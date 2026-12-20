import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { TestApiUrl } from '../msw/apiUrl';
import { server } from '../msw/server';
import { renderApp } from '../renderApp';

const Accept = `${TestApiUrl}/auth/invitations/accept`;

describe('AcceptInvitation', () => {
  it('AcceptInvitation_success_shouldPostTokenAndOpenCompany', async () => {
    // Arrange
    const bodies: unknown[] = [];
    server.use(http.post(Accept, async ({ request }) => { bodies.push(await request.json()); return HttpResponse.json({ companyKey: 'other' }); }));

    // Act
    const app = renderApp('/invite/tok123');

    // Assert
    await waitFor(() => { expect(app.path()).toBe('/c/other'); });
    expect(bodies).toEqual([{ token: 'tok123' }]);
  });

  it('AcceptInvitation_emailMismatch_shouldExplain', async () => {
    // Arrange
    server.use(http.post(Accept, () => HttpResponse.json({ title: 'Forbidden', status: 403, code: 'invitation_email_mismatch' }, { status: 403 })));

    // Act
    renderApp('/invite/tok123');

    // Assert
    expect(await screen.findByRole('alert')).toHaveTextContent('This invitation is for a different email address.');
  });
});
