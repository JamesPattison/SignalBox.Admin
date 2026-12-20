import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { components } from '../../src/api/schema';
import { DemoDev } from '../msw/apiUrl';
import { clone, Fixtures } from '../msw/fixtures';
import { server } from '../msw/server';
import { renderApp } from '../renderApp';

type Schemas = components['schemas'];

function recordSegmentSaves(respond?: () => Response): Schemas['UpdateSegmentRequest'][] {
  const saves: Schemas['UpdateSegmentRequest'][] = [];
  server.use(http.put(`${DemoDev}/segments/beta-testers`, async ({ request }) => {
    const body = await request.json() as Schemas['UpdateSegmentRequest'];
    saves.push(body);
    return respond?.() ?? HttpResponse.json({ ...clone(Fixtures.betaTesters), name: body.name, definition: body.definition, version: 2 });
  }));
  return saves;
}

async function openSegment(): Promise<ReturnType<typeof renderApp>> {
  const app = renderApp('/c/demo/p/demo/e/dev/segments/beta-testers');
  await screen.findByRole('heading', { level: 1, name: /Beta testers/ });
  return app;
}

describe('Segments', () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  it('SegmentListPage_withSeed_shouldListBetaTesters', async () => {
    // Act
    renderApp('/c/demo/p/demo/e/dev/segments');

    // Assert
    const table = await screen.findByRole('table', { name: 'Segments' });
    expect(within(table).getByRole('link', { name: 'beta-testers' })).toHaveAttribute('href', '/c/demo/p/demo/e/dev/segments/beta-testers');
    expect(within(table).getByText('Beta testers')).toBeInTheDocument();
  });

  it('SegmentEditorPage_addIncludedKey_shouldPutWithExpectedVersion', async () => {
    // Arrange
    const saves = recordSegmentSaves();
    const app = await openSegment();

    // Act
    await app.user.type(screen.getByRole('textbox', { name: 'Included context keys' }), 'user-ada{Enter}');
    await app.user.click(screen.getByRole('button', { name: 'Save' }));

    // Assert
    await waitFor(() => { expect(saves).toHaveLength(1); });
    expect(saves[0]).toEqual({ name: 'Beta testers', definition: { included: ['user-chen', 'user-ada'], excluded: [], rules: [] }, expectedVersion: 1 });
    expect(await screen.findByRole('status', { name: 'Save status' })).toHaveTextContent('Saved.');
  });

  it('SegmentEditorPage_addRule_shouldPutClausesWithoutServe', async () => {
    // Arrange
    const saves = recordSegmentSaves();
    const app = await openSegment();

    // Act
    await app.user.click(screen.getByRole('button', { name: 'Add rule' }));
    const rule = screen.getByRole('group', { name: 'Rule 1' });
    await app.user.type(within(rule).getByRole('textbox', { name: 'Attribute' }), 'email');
    await app.user.selectOptions(within(rule).getByRole('combobox', { name: 'Operator' }), 'endsWith');
    await app.user.type(within(rule).getByRole('textbox', { name: 'Values' }), '@pattisoft.example{Enter}');
    await app.user.click(screen.getByRole('button', { name: 'Save' }));

    // Assert
    await waitFor(() => { expect(saves).toHaveLength(1); });
    const rules = saves[0]?.definition.rules ?? [];
    expect(rules).toHaveLength(1);
    expect(rules[0]?.clauses).toEqual([{ attribute: 'email', op: 'endsWith', values: ['@pattisoft.example'], negate: false }]);
    expect(rules[0]).not.toHaveProperty('serve');
  });

  it('SegmentEditorPage_ruleOps_shouldNotOfferSegmentMatch', async () => {
    // Arrange
    const app = await openSegment();

    // Act
    await app.user.click(screen.getByRole('button', { name: 'Add rule' }));

    // Assert
    const operator = within(screen.getByRole('group', { name: 'Rule 1' })).getByRole('combobox', { name: 'Operator' });
    expect(within(operator).queryByRole('option', { name: 'is in segment' })).toBeNull();
    expect(within(operator).getByRole('option', { name: 'is one of' })).toBeInTheDocument();
  });

  it('SegmentEditorPage_with409_shouldOfferReload', async () => {
    // Arrange
    recordSegmentSaves(() => HttpResponse.json({ title: 'Conflict', status: 409 }, { status: 409 }));
    const app = await openSegment();
    await app.user.type(screen.getByRole('textbox', { name: 'Excluded context keys' }), 'user-bob{Enter}');

    // Act
    await app.user.click(screen.getByRole('button', { name: 'Save' }));

    // Assert
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Someone else changed this since you opened it.');
    expect(screen.getByRole('button', { name: 'Remove user-bob' })).toBeInTheDocument();
    vi.stubGlobal('confirm', vi.fn(() => true));
    server.use(http.get(`${DemoDev}/segments/beta-testers`, () => HttpResponse.json({ ...clone(Fixtures.betaTesters), definition: { included: ['user-chen', 'user-dee'], excluded: [], rules: [] }, version: 3 })));
    await app.user.click(within(alert).getByRole('button', { name: 'Reload latest' }));
    expect(await screen.findByRole('button', { name: 'Remove user-dee' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Remove user-bob' })).toBeNull();
  });

  it('SegmentEditorPage_with400OnIncluded_shouldShowUnderIncluded', async () => {
    // Arrange
    recordSegmentSaves(() => HttpResponse.json({ title: 'Validation failed', status: 400, errors: { 'Definition.Included': ['A key cannot be both included and excluded.'] } }, { status: 400 }));
    const app = await openSegment();
    await app.user.type(screen.getByRole('textbox', { name: 'Excluded context keys' }), 'user-chen{Enter}');

    // Act
    await app.user.click(screen.getByRole('button', { name: 'Save' }));

    // Assert
    expect(await within(screen.getByRole('group', { name: 'Included' })).findByText('A key cannot be both included and excluded.')).toBeInTheDocument();
  });

  it('SegmentListPage_createSegment_shouldPostEmptyDefinitionAndOpenIt', async () => {
    // Arrange
    const creates: Schemas['CreateSegmentRequest'][] = [];
    server.use(http.post(`${DemoDev}/segments`, async ({ request }) => {
      const body = await request.json() as Schemas['CreateSegmentRequest'];
      creates.push(body);
      return HttpResponse.json({ key: body.key, name: body.name, environmentKey: 'dev', definition: body.definition, version: 1 });
    }));
    const app = renderApp('/c/demo/p/demo/e/dev/segments');
    await app.user.click(await screen.findByRole('button', { name: 'New segment' }));
    const dialog = screen.getByRole('dialog', { name: 'New segment' });

    // Act
    await app.user.type(within(dialog).getByRole('textbox', { name: 'Key' }), 'staff');
    await app.user.type(within(dialog).getByRole('textbox', { name: 'Name' }), 'Staff');
    await app.user.click(within(dialog).getByRole('button', { name: 'Create segment' }));

    // Assert
    await waitFor(() => { expect(app.path()).toBe('/c/demo/p/demo/e/dev/segments/staff'); });
    expect(creates).toEqual([{ key: 'staff', name: 'Staff', definition: { included: [], excluded: [], rules: [] } }]);
  });

  it('SegmentEditorPage_with400OnDefinition_shouldShowIt', async () => {
    // Arrange
    recordSegmentSaves(() => HttpResponse.json({ title: 'Validation failed', status: 400, errors: { Definition: ['A definition is required.'] } }, { status: 400 }));
    const app = await openSegment();
    await app.user.type(screen.getByRole('textbox', { name: 'Excluded context keys' }), 'user-bob{Enter}');

    // Act
    await app.user.click(screen.getByRole('button', { name: 'Save' }));

    // Assert
    expect(await screen.findByText('A definition is required.')).toBeInTheDocument();
  });
});
