import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { DemoDev } from '../msw/apiUrl';
import { clone, Fixtures } from '../msw/fixtures';
import { server } from '../msw/server';
import { renderApp } from '../renderApp';

/** Records the body of every configuration save. */
function recordConfigSaves(status = 200): unknown[] {
  const bodies: unknown[] = [];
  server.use(http.put(`${DemoDev}/flags/:flagKey/configuration`, async ({ request }) => {
    bodies.push(await request.json());
    return status === 200
      ? HttpResponse.json({ ...clone(Fixtures.newCheckout), configuration: { ...clone(Fixtures.newCheckout).configuration, on: false }, version: 8 })
      : HttpResponse.json({ title: status === 409 ? 'Conflict' : 'Service Unavailable', status }, { status });
  }));
  return bodies;
}

describe('FlagListPage', () => {
  it('FlagListPage_withSeed_shouldListThreeFlags', async () => {
    // Arrange
    renderApp('/c/demo/p/demo/e/dev/flags');

    // Act
    const table = await screen.findByRole('table', { name: 'Flags' });

    // Assert
    const rows = await within(table).findAllByRole('row');
    expect(rows.slice(1).map((row) => within(row).getAllByRole('cell')[0]?.textContent)).toEqual(['banner-text', 'beta-dashboard', 'new-checkout']);
    expect(within(table).getByRole('switch', { name: 'new-checkout is on' })).toBeChecked();
  });

  it('FlagListPage_withUsage_shouldShowLastUsedAndBadges', async () => {
    // Arrange
    renderApp('/c/demo/p/demo/e/dev/flags');

    // Act
    const table = await screen.findByRole('table', { name: 'Flags' });

    // Assert
    expect(within(table).getByRole('columnheader', { name: 'Last used' })).toBeInTheDocument();
    const beta = await within(table).findByRole('row', { name: /beta-dashboard/ });
    await waitFor(() => { expect(within(beta).getByText('Never')).toBeInTheDocument(); });
    expect(within(beta).getByText('Unused 7+ days')).toBeInTheDocument();
    expect(within(within(table).getByRole('row', { name: /banner-text/ })).getByText('Serving one value')).toBeInTheDocument();
    expect(within(within(table).getByRole('row', { name: /new-checkout/ })).queryByText(/Unused|Serving one value/)).toBeNull();
  });

  it('FlagListPage_withSearch_shouldRequestSearchParam', async () => {
    // Arrange
    const searches: (string | null)[] = [];
    server.use(http.get(`${DemoDev}/flags`, ({ request }) => {
      searches.push(new URL(request.url).searchParams.get('Search'));
      return HttpResponse.json(clone(Fixtures.flagList));
    }));
    const app = renderApp('/c/demo/p/demo/e/dev/flags');
    await screen.findByRole('table', { name: 'Flags' });

    // Act
    await app.user.type(screen.getByRole('searchbox', { name: 'Search flags' }), 'checkout');

    // Assert
    await waitFor(() => { expect(searches).toContain('checkout'); });
  });

  it('FlagListPage_toggleOff_shouldPutConfigWithOnFalseAndExpectedVersion', async () => {
    // Arrange
    const saves = recordConfigSaves();
    const app = renderApp('/c/demo/p/demo/e/dev/flags');

    // Act
    await app.user.click(await screen.findByRole('switch', { name: 'new-checkout is on' }));

    // Assert
    await waitFor(() => { expect(saves).toHaveLength(1); });
    expect(saves[0]).toEqual({
      configuration: { ...Fixtures.newCheckout.configuration, on: false },
      clientSideAvailable: true,
      expectedVersion: 7,
    });
  });

  it('FlagListPage_toggleWith409_shouldShowConflictMessageAndKeepRow', async () => {
    // Arrange
    const saves = recordConfigSaves(409);
    const app = renderApp('/c/demo/p/demo/e/dev/flags');

    // Act
    await app.user.click(await screen.findByRole('switch', { name: 'new-checkout is on' }));

    // Assert
    expect(await screen.findByRole('alert')).toHaveTextContent('Someone else changed this since you opened it. Reload to see the latest version.');
    expect(saves).toHaveLength(1);
    expect(screen.getByRole('switch', { name: 'new-checkout is on' })).toBeChecked();
  });

  it('FlagListPage_withNetworkError_shouldShowCantReachBanner', async () => {
    // Arrange
    server.use(http.get(`${DemoDev}/flags`, () => HttpResponse.error()));

    // Act
    renderApp('/c/demo/p/demo/e/dev/flags');

    // Assert
    expect(await screen.findByRole('alert')).toHaveTextContent("Can't reach the Signalbox API at http://localhost:5080. Is it running?");
  });

  it('FlagListPage_with503OnToggle_shouldShowDatabaseUnavailable', async () => {
    // Arrange
    recordConfigSaves(503);
    const app = renderApp('/c/demo/p/demo/e/dev/flags');

    // Act
    await app.user.click(await screen.findByRole('switch', { name: 'new-checkout is on' }));

    // Assert
    expect(await screen.findByRole('alert')).toHaveTextContent("The database is unavailable. Flags are still being served; changes can't be saved right now.");
  });

  it('FlagListPage_withMoreThanOnePage_shouldRequestNextPage', async () => {
    // Arrange
    const pages: (string | null)[] = [];
    server.use(http.get(`${DemoDev}/flags`, ({ request }) => {
      pages.push(new URL(request.url).searchParams.get('Page'));
      return HttpResponse.json({ ...clone(Fixtures.flagList), totalCount: 120 });
    }));
    const app = renderApp('/c/demo/p/demo/e/dev/flags');
    await screen.findByText('Page 1 of 3');

    // Act
    await app.user.click(screen.getByRole('button', { name: 'Next page' }));

    // Assert
    await waitFor(() => { expect(pages).toContain('2'); });
  });

  it('FlagListPage_flagKey_shouldLinkToFlagPage', async () => {
    // Arrange
    renderApp('/c/demo/p/demo/e/dev/flags');

    // Act
    const link = await screen.findByRole('link', { name: 'new-checkout' });

    // Assert
    expect(link).toHaveAttribute('href', '/c/demo/p/demo/e/dev/flags/new-checkout');
  });
});
