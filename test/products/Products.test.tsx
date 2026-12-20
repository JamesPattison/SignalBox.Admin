import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { TestApiUrl } from '../msw/apiUrl';
import { server } from '../msw/server';
import { renderApp } from '../renderApp';

const Products = `${TestApiUrl}/admin/v1/companies/demo/products`;

describe('Products', () => {
  it('NewProduct_create_shouldPostEnvironmentsAndOpenTheFirst', async () => {
    // Arrange
    const bodies: unknown[] = [];
    server.use(http.post(Products, async ({ request }) => {
      bodies.push(await request.json());
      return HttpResponse.json({ key: 'web', name: 'Web', environments: [{ key: 'dev', name: 'Development', requiresConfirmation: false }] }, { status: 201 });
    }));
    const app = renderApp('/c/demo');
    await app.user.click(await screen.findByRole('button', { name: 'New product' }));

    // Act
    await app.user.type(screen.getByRole('textbox', { name: 'Key' }), 'web');
    await app.user.type(screen.getByRole('textbox', { name: 'Name' }), 'Web');
    await app.user.click(screen.getByRole('button', { name: 'Create product' }));

    // Assert
    await waitFor(() => { expect(app.path()).toBe('/c/demo/p/web/e/dev/flags'); });
    expect(bodies).toEqual([{
      key: 'web', name: 'Web',
      environments: [{ key: 'dev', name: 'Development', requiresConfirmation: false }, { key: 'prod', name: 'Production', requiresConfirmation: true }],
    }]);
  });

  it('ProductSettings_rename_shouldPutTheNewName', async () => {
    // Arrange
    const bodies: unknown[] = [];
    server.use(http.put(`${Products}/demo`, async ({ request }) => { bodies.push(await request.json()); return new HttpResponse(null, { status: 204 }); }));
    const app = renderApp('/c/demo/p/demo/settings');
    const name = await screen.findByRole('textbox', { name: 'Product name' });

    // Act
    await app.user.clear(name);
    await app.user.type(name, 'Demo app');
    await app.user.click(screen.getByRole('button', { name: 'Rename' }));

    // Assert
    await waitFor(() => { expect(bodies).toEqual([{ name: 'Demo app' }]); });
  });
});
