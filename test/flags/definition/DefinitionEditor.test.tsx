import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { components } from '../../../src/api/schema';
import { DemoDev } from '../../msw/apiUrl';
import { clone, Fixtures } from '../../msw/fixtures';
import { server } from '../../msw/server';
import { renderApp } from '../../renderApp';

type UpdateBody = components['schemas']['UpdateFlagRequest'];

function recordUpdates(respond?: () => Response): UpdateBody[] {
  const updates: UpdateBody[] = [];
  let saved: components['schemas']['FlagResponse'] | null = null;
  server.use(
    http.put(`${DemoDev}/flags/banner-text`, async ({ request }) => {
      const body = await request.json() as UpdateBody;
      updates.push(body);
      saved = { ...clone(Fixtures.bannerText), name: body.name, description: body.description ?? '', variations: body.variations, flagVersion: 2 };
      return respond?.() ?? HttpResponse.json(saved);
    }),
    // Like the API, later reads return what was saved.
    http.get(`${DemoDev}/flags/banner-text`, () => HttpResponse.json(respond === undefined && saved !== null ? saved : clone(Fixtures.bannerText))),
  );
  return updates;
}

async function openDefinition(): Promise<ReturnType<typeof renderApp>> {
  const app = renderApp('/c/demo/p/demo/e/dev/flags/banner-text');
  await app.user.click(await screen.findByRole('link', { name: 'Edit definition' }));
  await screen.findByRole('heading', { name: 'Edit Banner text' });
  return app;
}

describe('DefinitionEditor', () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  it('DefinitionEditor_rename_shouldPutWithFlagVersion', async () => {
    // Arrange
    const updates = recordUpdates();
    const app = await openDefinition();

    // Act
    await app.user.clear(screen.getByRole('textbox', { name: 'Name' }));
    await app.user.type(screen.getByRole('textbox', { name: 'Name' }), 'Home banner');
    await app.user.click(screen.getByRole('button', { name: 'Save definition' }));

    // Assert
    await waitFor(() => { expect(updates).toHaveLength(1); });
    expect(updates[0]).toEqual({
      name: 'Home banner', description: 'The welcome banner on the home page.',
      variations: [{ value: 'Welcome to Signalbox', name: 'default' }, { value: 'Welcome, UK visitors', name: 'uk' }], expectedVersion: 1,
    });
    await waitFor(() => { expect(app.path()).toBe('/c/demo/p/demo/e/dev/flags/banner-text'); });
    expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Home banner');
  });

  it('DefinitionEditor_withFixedKind_shouldNotOfferAddingVariations', async () => {
    // Arrange
    await openDefinition();

    // Assert
    expect(screen.queryByRole('button', { name: 'Add variation' })).toBeNull();
    expect(screen.queryByRole('button', { name: /^Remove variation/ })).toBeNull();
    expect(screen.getByText('String')).toBeInTheDocument();
  });

  it('DefinitionEditor_saveWith409_shouldKeepEditsAndOfferReload', async () => {
    // Arrange
    recordUpdates(() => HttpResponse.json({ title: 'Conflict', status: 409 }, { status: 409 }));
    const app = await openDefinition();
    await app.user.type(screen.getByRole('textbox', { name: 'Name of variation 2' }), '-visitors');

    // Act
    await app.user.click(screen.getByRole('button', { name: 'Save definition' }));

    // Assert
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Someone else changed this since you opened it.');
    expect(screen.getByRole('textbox', { name: 'Name of variation 2' })).toHaveValue('uk-visitors');
    vi.stubGlobal('confirm', vi.fn(() => true));
    server.use(http.get(`${DemoDev}/flags/banner-text`, () => HttpResponse.json({ ...clone(Fixtures.bannerText), name: 'Renamed elsewhere', flagVersion: 3 })));
    await app.user.click(within(alert).getByRole('button', { name: 'Reload latest' }));
    await waitFor(() => { expect(screen.getByRole('textbox', { name: 'Name' })).toHaveValue('Renamed elsewhere'); });
    expect(screen.getByRole('textbox', { name: 'Name of variation 2' })).toHaveValue('uk');
  });

  it('DefinitionEditor_saveWith400OnVariationName_shouldShowUnderThatName', async () => {
    // Arrange
    recordUpdates(() => HttpResponse.json({ title: 'Validation failed', status: 400, errors: { 'variations[1].name': ['Names must be 1 to 64 characters and unique.'] } }, { status: 400 }));
    const app = await openDefinition();
    await app.user.clear(screen.getByRole('textbox', { name: 'Name of variation 2' }));
    await app.user.type(screen.getByRole('textbox', { name: 'Name of variation 2' }), 'default');

    // Act
    await app.user.click(screen.getByRole('button', { name: 'Save definition' }));

    // Assert
    await waitFor(() => { expect(screen.getByRole('textbox', { name: 'Name of variation 2' })).toHaveAccessibleDescription('Names must be 1 to 64 characters and unique.'); });
  });
});
