import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { TestApiUrl } from '../msw/apiUrl';
import { server } from '../msw/server';
import { renderApp } from '../renderApp';

const Members = `${TestApiUrl}/admin/v1/companies/demo/members`;

describe('Members', () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  it('Members_remove_shouldListThenDeleteAfterConfirm', async () => {
    // Arrange
    vi.stubGlobal('confirm', vi.fn(() => true));
    const deleted: string[] = [];
    server.use(http.delete(`${Members}/:personId`, ({ params }) => { deleted.push(String(params['personId'])); return new HttpResponse(null, { status: 204 }); }));
    const app = renderApp('/c/demo/people');
    expect(await screen.findByRole('cell', { name: 'ben@example.com' })).toBeInTheDocument();

    // Act
    await app.user.click(screen.getByRole('button', { name: 'Remove Ben Builder' }));

    // Assert
    await waitFor(() => { expect(deleted).toEqual(['6f1d2c3b-0000-4000-8000-000000000002']); });
  });

  it('Members_removeLastOwner_shouldShowLastOwnerMessage', async () => {
    // Arrange
    vi.stubGlobal('confirm', vi.fn(() => true));
    server.use(http.delete(`${Members}/:personId`, () => HttpResponse.json({ title: 'Conflict', status: 409, code: 'last_owner' }, { status: 409 })));
    const app = renderApp('/c/demo/people');
    await screen.findByRole('cell', { name: 'ava@example.com' });

    // Act
    await app.user.click(screen.getByRole('button', { name: 'Remove Ava Owner' }));

    // Assert
    expect(await screen.findByRole('alert')).toHaveTextContent("You're the last Owner. Add another Owner first.");
  });
});
