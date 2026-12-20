import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { TestApiUrl } from '../msw/apiUrl';
import { server } from '../msw/server';
import { renderApp } from '../renderApp';

const Invitations = `${TestApiUrl}/admin/v1/companies/demo/invitations`;

describe('Invitations', () => {
  it('Invitations_create_shouldShowLinkOnceThenHideIt', async () => {
    // Arrange
    const bodies: unknown[] = [];
    server.use(http.post(Invitations, async ({ request }) => {
      bodies.push(await request.json());
      return HttpResponse.json({ id: 'i1', email: 'new@example.com', expiresAt: '2026-12-27T09:00:00Z', link: '/invite/tok123' }, { status: 201 });
    }));
    const app = renderApp('/c/demo/people?tab=invitations');
    await app.user.type(await screen.findByRole('textbox', { name: 'Email' }), 'new@example.com');
    await app.user.click(await screen.findByRole('checkbox', { name: 'Web team' }));

    // Act
    await app.user.click(screen.getByRole('button', { name: 'Invite' }));
    const link = await screen.findByRole('textbox', { name: 'Invitation link' });
    await app.user.click(screen.getByRole('button', { name: 'Done' }));

    // Assert
    expect(bodies).toEqual([{ email: 'new@example.com', teamIds: ['a0000000-0000-4000-8000-000000000002'] }]);
    expect(link).toHaveValue(`${window.location.origin}/invite/tok123`);
    expect(screen.getByText('No pending invitations.')).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: 'Invitation link' })).not.toBeInTheDocument();
    expect(screen.queryByText(/tok123/)).not.toBeInTheDocument();
  });

  it('Invitations_revoke_shouldPostRevoke', async () => {
    // Arrange
    const revoked: string[] = [];
    server.use(
      http.get(Invitations, () => HttpResponse.json([{ id: 'i9', email: 'old@example.com', createdAt: '2026-12-19T09:00:00Z', expiresAt: '2026-12-26T09:00:00Z', teamIds: [] }])),
      http.post(`${Invitations}/:id/revoke`, ({ params }) => { revoked.push(String(params['id'])); return new HttpResponse(null, { status: 204 }); }),
    );
    const app = renderApp('/c/demo/people?tab=invitations');

    // Act
    await app.user.click(await screen.findByRole('button', { name: 'Revoke old@example.com' }));

    // Assert
    await waitFor(() => { expect(revoked).toEqual(['i9']); });
  });
});
