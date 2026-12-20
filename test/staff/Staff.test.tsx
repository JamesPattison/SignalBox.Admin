import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { TestApiUrl } from '../msw/apiUrl';
import { Fixtures } from '../msw/fixtures';
import { server } from '../msw/server';
import { renderApp } from '../renderApp';

describe('Staff', () => {
  it('Staff_forNonStaff_shouldHidePageAndNav', async () => {
    // Act
    renderApp('/staff');

    // Assert
    expect(await screen.findByText('This page is for Pattisoft staff.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Create company' })).not.toBeInTheDocument();
  });

  it('Staff_createCompany_shouldOfferInviteTheFirstOwner', async () => {
    // Arrange
    const bodies: unknown[] = [];
    server.use(
      http.get(`${TestApiUrl}/auth/me`, () => HttpResponse.json(Fixtures.meStaff)),
      http.get(`${TestApiUrl}/staff/v1/companies`, () => HttpResponse.json([{ key: 'demo', name: 'Demo Ltd', createdAt: '2026-12-20T09:00:00Z', memberCount: 4 }])),
      http.post(`${TestApiUrl}/staff/v1/companies`, async ({ request }) => {
        bodies.push(await request.json());
        return HttpResponse.json({ key: 'acme', name: 'Acme Ltd', createdAt: '2026-12-20T10:00:00Z', memberCount: 0 }, { status: 201 });
      }),
    );
    const app = renderApp('/staff');
    await app.user.type(await screen.findByRole('textbox', { name: 'Company key' }), 'acme');
    await app.user.type(screen.getByRole('textbox', { name: 'Company name' }), 'Acme Ltd');

    // Act
    await app.user.click(screen.getByRole('button', { name: 'Create company' }));
    await app.user.click(await screen.findByRole('link', { name: 'Invite the first Owner' }));

    // Assert
    expect(bodies).toEqual([{ key: 'acme', name: 'Acme Ltd' }]);
    expect(app.path()).toBe('/c/acme/people?tab=invitations');
  });
});
