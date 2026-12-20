import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { components } from '../../src/api/schema';
import { DemoDev } from '../msw/apiUrl';
import { clone, Fixtures } from '../msw/fixtures';
import { server } from '../msw/server';
import { renderApp } from '../renderApp';

type Schemas = components['schemas'];

/** A fake created key; never a real secret. */
const CreatedKey = 'sbk_dev_FAKEFAKEFAKEFAKEFAKE1234';

function recordCreates(): Schemas['CreateClientKeyRequest'][] {
  const creates: Schemas['CreateClientKeyRequest'][] = [];
  server.use(http.post(`${DemoDev}/client-keys`, async ({ request }) => {
    const body = await request.json() as Schemas['CreateClientKeyRequest'];
    creates.push(body);
    return HttpResponse.json({ id: 2, name: body.name, keyPrefix: CreatedKey.slice(0, 8), allowedOrigins: body.allowedOrigins, createdAt: '2026-12-19T08:00:00Z', createdBy: 'dev', key: CreatedKey });
  }));
  return creates;
}

async function openCreate(): Promise<{ app: ReturnType<typeof renderApp>; dialog: HTMLElement }> {
  const app = renderApp('/c/demo/p/demo/e/dev/client-keys');
  await app.user.click(await screen.findByRole('button', { name: 'New key' }));
  return { app, dialog: screen.getByRole('dialog', { name: 'New key' }) };
}

async function createKey(app: ReturnType<typeof renderApp>, dialog: HTMLElement): Promise<HTMLElement> {
  await app.user.type(within(dialog).getByRole('textbox', { name: 'Name' }), 'Samples');
  await app.user.type(within(dialog).getByRole('textbox', { name: 'Allowed origins' }), 'http://localhost:5174');
  await app.user.click(within(dialog).getByRole('button', { name: 'Create key' }));
  return screen.findByRole('dialog', { name: 'Your new key' });
}

describe('ClientKeys', () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  it('ClientKeyListPage_withSeed_shouldShowNamePrefixOriginsAndStatus', async () => {
    // Act
    renderApp('/c/demo/p/demo/e/dev/client-keys');

    // Assert
    const table = await screen.findByRole('table', { name: 'Keys' });
    const row = within(table).getAllByRole('row')[1];
    expect(row).toBeDefined();
    const cells = within(row as HTMLElement).getAllByRole('cell').map((cell) => cell.textContent);
    expect(cells.slice(0, 6)).toEqual(['Development browser key', 'Browser', 'dev-clie…', 'http://localhost:5174http://localhost:4200', '2026-12-18 19:20 UTC', 'Active']);
  });

  it('CreateClientKeyDialog_withPathInOrigin_shouldBlockSubmit', async () => {
    // Arrange
    const creates = recordCreates();
    const { app, dialog } = await openCreate();
    await app.user.type(within(dialog).getByRole('textbox', { name: 'Name' }), 'Samples');

    // Act
    await app.user.type(within(dialog).getByRole('textbox', { name: 'Allowed origins' }), 'http://localhost:5174/app');

    // Assert
    expect(within(dialog).getByRole('textbox', { name: 'Allowed origins' })).toHaveAccessibleDescription(
      '"http://localhost:5174/app" isn\'t an origin. Use scheme://host[:port], such as http://localhost:5174, with no path.',
    );
    expect(within(dialog).getByRole('button', { name: 'Create key' })).toBeDisabled();
    expect(creates).toHaveLength(0);
  });

  it('CreateClientKeyDialog_onCreated_shouldRevealKeyOnce', async () => {
    // Arrange
    const creates = recordCreates();
    const { app, dialog } = await openCreate();

    // Act
    const reveal = await createKey(app, dialog);

    // Assert
    expect(creates).toEqual([{ name: 'Samples', kind: 'client', allowedOrigins: ['http://localhost:5174'] }]);
    expect(within(reveal).getByRole('textbox', { name: 'Client key' })).toHaveValue(CreatedKey);
    expect(within(reveal).getByText('This is the only time the key is shown.')).toBeInTheDocument();
    await app.user.click(within(reveal).getByRole('button', { name: 'Copy' }));
    expect(await navigator.clipboard.readText()).toBe(CreatedKey);
    await app.user.click(within(reveal).getByRole('button', { name: 'Done' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(document.body.innerHTML).not.toContain(CreatedKey);
    const cached = JSON.stringify([
      app.queryClient.getQueryCache().getAll().map((query) => query.state.data),
      app.queryClient.getMutationCache().getAll().map((mutation) => mutation.state.data),
    ]);
    expect(cached).not.toContain(CreatedKey);
    expect(window.location.href).not.toContain(CreatedKey);
  });

  it('NewKeyReveal_closeWithoutCopy_shouldConfirm', async () => {
    // Arrange
    recordCreates();
    const { app, dialog } = await openCreate();
    const reveal = await createKey(app, dialog);
    const confirm = vi.fn(() => false);
    vi.stubGlobal('confirm', confirm);

    // Act
    await app.user.click(within(reveal).getByRole('button', { name: 'Done' }));

    // Assert
    expect(confirm).toHaveBeenCalledWith('You haven\'t copied the key, and it can\'t be shown again. Close anyway?');
    expect(screen.getByRole('dialog', { name: 'Your new key' })).toBeInTheDocument();
    confirm.mockReturnValue(true);
    await app.user.click(within(reveal).getByRole('button', { name: 'Done' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('RevokeClientKeyButton_confirm_shouldPostRevokeAndShowRevoked', async () => {
    // Arrange
    const revoked: string[] = [];
    let keys = clone(Fixtures.clientKeys);
    server.use(
      http.get(`${DemoDev}/client-keys`, () => HttpResponse.json(keys)),
      http.post(`${DemoDev}/client-keys/:id/revoke`, ({ params }) => {
        revoked.push(String(params['id']));
        keys = { items: keys.items.map((key) => (String(key.id) === params['id'] ? { ...key, revokedAt: '2026-12-19T09:30:00Z' } : key)) };
        return HttpResponse.json(keys.items[0]);
      }),
    );
    const confirm = vi.fn(() => true);
    vi.stubGlobal('confirm', confirm);
    const app = renderApp('/c/demo/p/demo/e/dev/client-keys');

    // Act
    await app.user.click(await screen.findByRole('button', { name: 'Revoke Development browser key' }));

    // Assert
    expect(confirm).toHaveBeenCalledOnce();
    await waitFor(() => { expect(revoked).toEqual(['1']); });
    expect(await screen.findByText('Revoked 2026-12-19 09:30 UTC')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Revoke Development browser key' })).toBeNull();
  });

  it('RevokeClientKeyButton_cancel_shouldNotPost', async () => {
    // Arrange
    const revoked: string[] = [];
    server.use(http.post(`${DemoDev}/client-keys/:id/revoke`, ({ params }) => { revoked.push(String(params['id'])); return HttpResponse.json({}); }));
    vi.stubGlobal('confirm', vi.fn(() => false));
    const app = renderApp('/c/demo/p/demo/e/dev/client-keys');

    // Act
    await app.user.click(await screen.findByRole('button', { name: 'Revoke Development browser key' }));

    // Assert
    expect(revoked).toHaveLength(0);
    const row = screen.getByRole('row', { name: /Development browser key/ });
    expect(within(row).getByText('Active')).toBeInTheDocument();
  });

  it('ClientKeyListPage_withServerKey_shouldShowServerKindAndNoOrigins', async () => {
    // Act
    renderApp('/c/demo/p/demo/e/dev/client-keys');

    // Assert
    const table = await screen.findByRole('table', { name: 'Keys' });
    const row = within(table).getAllByRole('row')[2];
    const cells = within(row as HTMLElement).getAllByRole('cell').map((cell) => cell.textContent);
    expect(cells.slice(0, 4)).toEqual(['Development server key', 'Server', 'dev-serv…', 'None: server keys work only outside browsers']);
  });

  it('CreateClientKeyDialog_withServerKind_shouldHideOriginsAndSendKindServer', async () => {
    // Arrange
    const creates = recordCreates();
    const { app, dialog } = await openCreate();
    await app.user.type(within(dialog).getByRole('textbox', { name: 'Name' }), 'Checkout service');

    // Act
    await app.user.click(within(dialog).getByRole('radio', { name: 'Server SDK key' }));
    await app.user.click(within(dialog).getByRole('button', { name: 'Create key' }));

    // Assert
    expect(await screen.findByRole('dialog', { name: 'Your new key' })).toBeInTheDocument();
    expect(creates).toEqual([{ name: 'Checkout service', kind: 'server', allowedOrigins: [] }]);
  });

  it('CreateClientKeyDialog_withServerKind_shouldWarnNeverToPutItInABrowser', async () => {
    // Arrange
    const { app, dialog } = await openCreate();

    // Act
    await app.user.click(within(dialog).getByRole('radio', { name: 'Server SDK key' }));

    // Assert
    expect(within(dialog).queryByRole('textbox', { name: 'Allowed origins' })).toBeNull();
    expect(within(dialog).getByText(/never put it in a browser app/i)).toBeInTheDocument();
  });

  it('CreateClientKeyDialog_byDefault_shouldCreateBrowserKeyWithKindClient', async () => {
    // Arrange
    const creates = recordCreates();
    const { app, dialog } = await openCreate();

    // Act
    await createKey(app, dialog);

    // Assert
    expect(creates).toEqual([{ name: 'Samples', kind: 'client', allowedOrigins: ['http://localhost:5174'] }]);
  });
});
