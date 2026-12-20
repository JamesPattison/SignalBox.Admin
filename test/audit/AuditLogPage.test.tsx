import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { DemoDev } from '../msw/apiUrl';
import { clone, Fixtures } from '../msw/fixtures';
import { server } from '../msw/server';
import { renderApp } from '../renderApp';

async function openAudit(): Promise<{ app: ReturnType<typeof renderApp>; rows: HTMLElement[] }> {
  const app = renderApp('/c/demo/p/demo/e/dev/audit');
  const table = await screen.findByRole('table', { name: 'Audit log' });
  const rows = within(table).getAllByRole('row').filter((row) => within(row).queryAllByRole('cell').length > 0);
  return { app, rows };
}

describe('AuditLogPage', () => {
  it('AuditLogPage_withSeedEvent_shouldShowActorAndDescription', async () => {
    // Act
    const { rows } = await openAudit();

    // Assert
    expect(rows).toHaveLength(3);
    const first = rows[0] as HTMLElement;
    expect(within(first).getByText('dev@signalbox.local')).toBeInTheDocument();
    expect(within(first).getByText('Updated flag New checkout in Development')).toBeInTheDocument();
    expect(within(first).getByText('Flag config updated')).toBeInTheDocument();
    expect(within(first).getByText('new-checkout')).toBeInTheDocument();
    const time = first.querySelector('time');
    expect(time).toHaveAttribute('dateTime', '2026-12-19T07:08:48.713Z');
    expect(time).toHaveAttribute('title', '2026-12-19T07:08:48.713Z');
    expect(time?.textContent).toBe(new Date('2026-12-19T07:08:48.713Z').toLocaleString());
  });

  it('AuditLogPage_expandRow_shouldShowOnChangeFromTrueToFalse', async () => {
    // Arrange
    const { app, rows } = await openAudit();
    const turnedOff = rows[1] as HTMLElement;

    // Act
    await app.user.click(within(turnedOff).getByRole('button', { name: 'Show changes' }));

    // Assert
    const diff = screen.getByRole('list', { name: 'Changes to new-checkout' });
    const lines = within(diff).getAllByRole('listitem').map((item) => item.textContent);
    expect(lines.filter((line) => line.startsWith('-') || line.startsWith('+'))).toEqual(['-    "on": true,', '+    "on": false,']);
    expect(lines.some((line) => line.includes('unchanged line'))).toBe(true);
    expect(within(turnedOff).getByRole('button', { name: 'Hide changes' })).toHaveAttribute('aria-expanded', 'true');
  });

  it('AuditLogPage_paging_shouldRequestPage2', async () => {
    // Arrange
    const pages: (string | null)[] = [];
    server.use(http.get(`${DemoDev}/audit`, ({ request }) => {
      const url = new URL(request.url);
      pages.push(`${url.searchParams.get('Page') ?? ''}/${url.searchParams.get('PageSize') ?? ''}`);
      return HttpResponse.json({ ...clone(Fixtures.auditPage), totalCount: 60, page: Number(url.searchParams.get('Page')), pageSize: 25 });
    }));
    const { app } = await openAudit();

    // Act
    await app.user.click(screen.getByRole('button', { name: 'Next page' }));

    // Assert
    await waitFor(() => { expect(pages).toEqual(['1/25', '2/25']); });
    expect(await screen.findByText('Page 2 of 3')).toBeInTheDocument();
  });

  it('AuditLogPage_withNoEvents_shouldSaySo', async () => {
    // Arrange
    server.use(http.get(`${DemoDev}/audit`, () => HttpResponse.json({ items: [], totalCount: 0, page: 1, pageSize: 25 })));

    // Act
    renderApp('/c/demo/p/demo/e/dev/audit');

    // Assert
    expect(await screen.findByText('No changes recorded in this environment yet.')).toBeInTheDocument();
  });
});
