import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { TestApiUrl } from '../msw/apiUrl';
import { server } from '../msw/server';
import { renderApp } from '../renderApp';

const Teams = `${TestApiUrl}/admin/v1/companies/demo/teams`;

async function openTeams(): Promise<ReturnType<typeof renderApp>> {
  const app = renderApp('/c/demo/people?tab=teams');
  await screen.findByRole('article', { name: 'Web team' });
  return app;
}

describe('Teams', () => {
  it('Teams_create_shouldPostTheName', async () => {
    // Arrange
    const bodies: unknown[] = [];
    server.use(http.post(Teams, async ({ request }) => { bodies.push(await request.json()); return HttpResponse.json({ id: 'x', name: 'QA', isOwners: false, members: [], grants: [] }); }));
    const app = await openTeams();

    // Act
    await app.user.type(screen.getByRole('textbox', { name: 'New team name' }), 'QA');
    await app.user.click(screen.getByRole('button', { name: 'Create team' }));

    // Assert
    await waitFor(() => { expect(bodies).toEqual([{ name: 'QA' }]); });
  });

  it('Teams_grantPicker_shouldSendProductAndEnvironment', async () => {
    // Arrange
    const bodies: unknown[] = [];
    server.use(http.post(`${Teams}/:teamId/grants`, async ({ request }) => { bodies.push(await request.json()); return HttpResponse.json({ id: 'g', role: 'editor', productKey: 'demo', environmentKey: 'prod' }); }));
    const app = await openTeams();
    const web = screen.getByRole('article', { name: 'Web team' });

    // Act
    await app.user.selectOptions(within(web).getByRole('combobox', { name: 'Role' }), 'editor');
    await app.user.selectOptions(within(web).getByRole('combobox', { name: 'Product' }), 'demo');
    await app.user.selectOptions(within(web).getByRole('combobox', { name: 'Environment' }), 'prod');
    await app.user.click(within(web).getByRole('button', { name: 'Add grant' }));

    // Assert
    await waitFor(() => { expect(bodies).toEqual([{ role: 'editor', productKey: 'demo', environmentKey: 'prod' }]); });
  });

  it('Teams_grantPicker_shouldNotOfferOwnerOrEditOwnersGrants', async () => {
    // Arrange
    await openTeams();
    const web = screen.getByRole('article', { name: 'Web team' });
    const owners = screen.getByRole('article', { name: 'Owners' });

    // Assert
    expect(within(within(web).getByRole('combobox', { name: 'Role' })).getAllByRole('option').map((option) => option.textContent)).toEqual(['Admin', 'Editor', 'Viewer']);
    expect(within(owners).queryByRole('button', { name: 'Add grant' })).not.toBeInTheDocument();
    expect(within(owners).queryByRole('button', { name: 'Rename' })).not.toBeInTheDocument();
  });
});
