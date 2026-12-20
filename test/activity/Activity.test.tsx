import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { TestApiUrl } from '../msw/apiUrl';
import { Fixtures } from '../msw/fixtures';
import { server } from '../msw/server';
import { renderApp } from '../renderApp';

describe('Activity', () => {
  it('Activity_staffEvent_shouldShowStaffBadge', async () => {
    // Arrange
    const access = { ...Fixtures.myAccess, company: [...Fixtures.myAccess.company, 'audit.read'] };
    server.use(
      http.get(`${TestApiUrl}/admin/v1/companies/demo/my-access`, () => HttpResponse.json(access)),
      http.get(`${TestApiUrl}/admin/v1/companies/demo/audit`, () => HttpResponse.json({
        items: [
          { id: 2, event: 'MemberAdded', entityKey: 'new@example.com', actor: 'sam@example.com', actorIsStaff: true, description: 'Added new@example.com', occurredAt: '2026-12-20T10:00:00Z' },
          { id: 1, event: 'TeamCreated', entityKey: 'QA', actor: 'ava@example.com', actorIsStaff: false, description: 'Created team QA', occurredAt: '2026-12-20T09:00:00Z' },
        ],
        totalCount: 2, page: 1, pageSize: 50,
      })),
    );

    // Act
    renderApp('/c/demo/activity');

    // Assert
    const rows = within(await screen.findByRole('table', { name: 'Activity' })).getAllByRole('row').slice(1);
    expect(within(rows[0] as HTMLElement).getByText('Staff')).toBeInTheDocument();
    expect(within(rows[1] as HTMLElement).queryByText('Staff')).not.toBeInTheDocument();
  });
});
