import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DemoDev, DemoProd, TestApiUrl } from '../msw/apiUrl';
import { clone, Fixtures } from '../msw/fixtures';
import { server } from '../msw/server';
import { renderApp } from '../renderApp';

/** One write the API received: where, and the confirmation header it carried. */
interface Write {
  method: string;
  path: string;
  confirm: string | null;
}

/** Records every PUT and POST under `root`, answering like the API: 428 without the header when `guarded`. */
function recordWrites(root: string, guarded: boolean): Write[] {
  const writes: Write[] = [];
  const answer = ({ request }: { request: Request }): Response => {
    const confirm = request.headers.get('X-Confirm-Environment');
    writes.push({ method: request.method, path: new URL(request.url).pathname, confirm });
    if (guarded && confirm !== 'prod') {
      return HttpResponse.json({ title: 'Confirm the environment', status: 428, environmentKey: 'prod', environmentName: 'Production' }, { status: 428 });
    }

    if (request.url.includes('/client-keys')) {
      return HttpResponse.json({ ...clone(Fixtures.clientKeys).items[0], revokedAt: '2026-12-19T09:30:00Z' });
    }

    return request.url.includes('/segments')
      ? HttpResponse.json({ ...clone(Fixtures.betaTesters), version: 2 })
      : HttpResponse.json({ ...clone(Fixtures.newCheckout), configuration: { ...clone(Fixtures.newCheckout).configuration, on: false }, version: 8 });
  };
  server.use(http.put(`${root}/*`, answer), http.post(`${root}/*`, answer));
  return writes;
}

async function openConfirmation(app: ReturnType<typeof renderApp>): Promise<HTMLElement> {
  await app.user.click(await screen.findByRole('switch', { name: 'new-checkout is on' }));
  return screen.findByRole('dialog', { name: 'Confirm the environment' });
}

describe('Production confirmation', () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  it('ProtectedEnvironmentStrip_inProduction_shouldShow', async () => {
    // Act
    renderApp('/c/demo/p/demo/e/prod/flags');

    // Assert
    expect(await screen.findByText('Production: changes need confirmation')).toBeInTheDocument();
  });

  it('ProtectedEnvironmentStrip_inDevelopment_shouldNotShow', async () => {
    // Act
    renderApp('/c/demo/p/demo/e/dev/flags');
    await screen.findByRole('table', { name: 'Flags' });

    // Assert
    expect(screen.queryByText(/changes need confirmation/)).toBeNull();
  });

  it('ConfirmEnvironmentDialog_shouldEnableSaveOnlyWhenNameTyped', async () => {
    // Arrange
    recordWrites(DemoProd, true);
    const app = renderApp('/c/demo/p/demo/e/prod/flags');
    const dialog = await openConfirmation(app);
    const field = within(dialog).getByRole('textbox', { name: 'Environment name' });
    const save = within(dialog).getByRole('button', { name: 'Save to Production' });

    // Act
    await app.user.type(field, 'prod');
    const afterKey = (save as HTMLButtonElement).disabled;
    await app.user.clear(field);
    await app.user.type(field, ' production ');

    // Assert
    expect(dialog).toHaveTextContent("You're changing Production. Type Production to confirm.");
    expect(afterKey).toBe(true);
    expect(save).toBeEnabled();
  });

  it('FlagListPage_switchInProduction_shouldAskThenSendConfirmHeader', async () => {
    // Arrange
    const writes = recordWrites(DemoProd, true);
    const app = renderApp('/c/demo/p/demo/e/prod/flags');
    const dialog = await openConfirmation(app);

    // Act
    const beforeConfirm = writes.length;
    await app.user.type(within(dialog).getByRole('textbox', { name: 'Environment name' }), 'Production');
    await app.user.click(within(dialog).getByRole('button', { name: 'Save to Production' }));

    // Assert
    expect(beforeConfirm).toBe(0);
    await waitFor(() => { expect(writes).toEqual([{ method: 'PUT', path: '/admin/v1/companies/demo/products/demo/environments/prod/flags/new-checkout/configuration', confirm: 'prod' }]); });
    await waitFor(() => { expect(screen.queryByRole('dialog')).toBeNull(); });
    expect(screen.queryByRole('alert')).toBeNull();
  });

  it('ConfirmEnvironmentDialog_onCancel_shouldNotSave', async () => {
    // Arrange
    const writes = recordWrites(DemoProd, true);
    const app = renderApp('/c/demo/p/demo/e/prod/flags');
    const dialog = await openConfirmation(app);

    // Act
    await app.user.click(within(dialog).getByRole('button', { name: 'Cancel' }));

    // Assert
    await waitFor(() => { expect(screen.queryByRole('dialog')).toBeNull(); });
    expect(writes).toHaveLength(0);
    expect(screen.queryByRole('alert')).toBeNull();
    expect(screen.getByRole('switch', { name: 'new-checkout is on' })).toBeChecked();
  });

  it('FlagListPage_switchInDevelopment_shouldSaveWithoutAsking', async () => {
    // Arrange
    const writes = recordWrites(DemoDev, false);
    const app = renderApp('/c/demo/p/demo/e/dev/flags');

    // Act
    await app.user.click(await screen.findByRole('switch', { name: 'new-checkout is on' }));

    // Assert
    await waitFor(() => { expect(writes).toHaveLength(1); });
    expect(writes[0]?.confirm).toBeNull();
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('FlagEditorPage_escapeOnConfirmation_shouldKeepEditsUnsaved', async () => {
    // Arrange
    const writes = recordWrites(DemoProd, true);
    const app = renderApp('/c/demo/p/demo/e/prod/flags/new-checkout');
    await screen.findByRole('heading', { level: 1 });
    await app.user.click(screen.getByRole('switch', { name: 'new-checkout is on' }));
    await app.user.click(screen.getByRole('button', { name: 'Save' }));
    await screen.findByRole('dialog', { name: 'Confirm the environment' });

    // Act
    await app.user.keyboard('{Escape}');

    // Assert
    await waitFor(() => { expect(screen.queryByRole('dialog')).toBeNull(); });
    expect(writes).toHaveLength(0);
    expect(screen.getByRole('switch', { name: 'new-checkout is off' })).not.toBeChecked();
    expect(screen.getByRole('status', { name: 'Save status' })).toHaveTextContent('Unsaved changes.');
  });

  it('FlagConfigPage_on428_shouldOpenConfirmation', async () => {
    // Arrange: the products list is stale and doesn't know Production is protected, so the API's 428 is the first sign.
    const products = clone(Fixtures.products);
    products.items = products.items.map((product) => ({ ...product, environments: product.environments.map((environment) => ({ ...environment, requiresConfirmation: false })) }));
    server.use(http.get(`${TestApiUrl}/admin/v1/companies/demo/products`, () => HttpResponse.json(products)));
    const writes = recordWrites(DemoProd, true);
    const app = renderApp('/c/demo/p/demo/e/prod/flags/new-checkout');
    await screen.findByRole('heading', { level: 1 });
    await app.user.click(screen.getByRole('switch', { name: 'new-checkout is on' }));
    await app.user.click(screen.getByRole('button', { name: 'Save' }));

    // Act
    const dialog = await screen.findByRole('dialog', { name: 'Confirm the environment' });
    await app.user.type(within(dialog).getByRole('textbox', { name: 'Environment name' }), 'Production');
    await app.user.click(within(dialog).getByRole('button', { name: 'Save to Production' }));

    // Assert
    expect(await screen.findByRole('status', { name: 'Save status' })).toHaveTextContent('Saved.');
    expect(writes.map((write) => write.confirm)).toEqual([null, 'prod']);
  });

  it('SegmentEditorPage_saveInProduction_shouldSendConfirmHeader', async () => {
    // Arrange
    const writes = recordWrites(DemoProd, true);
    const app = renderApp('/c/demo/p/demo/e/prod/segments/beta-testers');
    await screen.findByRole('heading', { level: 1, name: /Beta testers/ });
    await app.user.type(screen.getByRole('textbox', { name: 'Included context keys' }), 'user-ada{Enter}');
    await app.user.click(screen.getByRole('button', { name: 'Save' }));

    // Act
    const dialog = await screen.findByRole('dialog', { name: 'Confirm the environment' });
    await app.user.type(within(dialog).getByRole('textbox', { name: 'Environment name' }), 'production');
    await app.user.click(within(dialog).getByRole('button', { name: 'Save to Production' }));

    // Assert
    await waitFor(() => { expect(writes).toEqual([{ method: 'PUT', path: '/admin/v1/companies/demo/products/demo/environments/prod/segments/beta-testers', confirm: 'prod' }]); });
  });

  it('RevokeClientKeyButton_inProduction_shouldSendConfirmHeader', async () => {
    // Arrange
    vi.stubGlobal('confirm', vi.fn(() => true));
    const writes = recordWrites(DemoProd, true);
    const app = renderApp('/c/demo/p/demo/e/prod/client-keys');
    await app.user.click(await screen.findByRole('button', { name: 'Revoke Development browser key' }));

    // Act
    const dialog = await screen.findByRole('dialog', { name: 'Confirm the environment' });
    await app.user.type(within(dialog).getByRole('textbox', { name: 'Environment name' }), 'Production');
    await app.user.click(within(dialog).getByRole('button', { name: 'Save to Production' }));

    // Assert
    await waitFor(() => { expect(writes).toEqual([{ method: 'POST', path: '/admin/v1/companies/demo/products/demo/environments/prod/client-keys/1/revoke', confirm: 'prod' }]); });
  });
});
