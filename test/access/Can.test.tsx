import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { TestApiUrl } from '../msw/apiUrl';
import { Fixtures } from '../msw/fixtures';
import { server } from '../msw/server';
import { renderApp } from '../renderApp';

describe('Can', () => {
  it('Can_withoutCapability_shouldRenderFallback', async () => {
    // Arrange
    server.use(http.get(`${TestApiUrl}/admin/v1/companies/demo/my-access`, () => HttpResponse.json(Fixtures.myAccessViewer)));

    // Act
    renderApp('/c/demo/p/demo/e/dev/client-keys');

    // Assert
    expect(await screen.findByText("You don't have permission to manage keys here.")).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'New key' })).not.toBeInTheDocument();
  });
});
