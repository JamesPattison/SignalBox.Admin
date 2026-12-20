import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { TestApiUrl } from '../msw/apiUrl';
import { Fixtures } from '../msw/fixtures';
import { server } from '../msw/server';
import { renderApp } from '../renderApp';

describe('CompanySettings', () => {
  it('CompanySettings_rename_shouldPutTheNewName', async () => {
    // Arrange
    const bodies: unknown[] = [];
    server.use(http.put(`${TestApiUrl}/admin/v1/companies/demo`, async ({ request }) => { bodies.push(await request.json()); return new HttpResponse(null, { status: 204 }); }));
    const app = renderApp('/c/demo/settings');
    const name = await screen.findByRole('textbox', { name: 'Company name' });

    // Act
    await app.user.clear(name);
    await app.user.type(name, 'Demo Limited');
    await app.user.click(screen.getByRole('button', { name: 'Rename' }));

    // Assert
    await waitFor(() => { expect(bodies).toEqual([{ name: 'Demo Limited' }]); });
  });

  it('CompanySettings_withoutCompanyManage_shouldHideFormAndNav', async () => {
    // Arrange
    server.use(http.get(`${TestApiUrl}/admin/v1/companies/demo/my-access`, () => HttpResponse.json(Fixtures.myAccessViewer)));

    // Act
    renderApp('/c/demo/settings');

    // Assert
    expect(await screen.findByText("You don't have permission to manage this company.")).toBeInTheDocument();
    expect(screen.queryByRole('textbox', { name: 'Company name' })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Settings' })).not.toBeInTheDocument();
  });
});
