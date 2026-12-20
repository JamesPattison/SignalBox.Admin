import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { TestApiUrl } from '../msw/apiUrl';
import { Fixtures } from '../msw/fixtures';
import { server } from '../msw/server';
import { renderApp } from '../renderApp';

describe('Shell', () => {
  it('Shell_withProducts_shouldListEnvironmentsOfCurrentProduct', async () => {
    // Arrange
    renderApp('/c/demo/p/demo/e/dev/flags');

    // Act
    await screen.findByRole('option', { name: 'Production' });
    const picker = screen.getByRole('combobox', { name: 'Environment' });

    // Assert
    expect(Array.from((picker as HTMLSelectElement).options).map((option) => option.text)).toEqual(['Development', 'Production']);
    expect(picker).toHaveValue('dev');
  });

  it('Shell_onEnvironmentChange_shouldNavigateToSamePageInNewEnvironment', async () => {
    // Arrange
    const app = renderApp('/c/demo/p/demo/e/dev/segments');
    await screen.findByRole('option', { name: 'Production' });
    const picker = screen.getByRole('combobox', { name: 'Environment' });

    // Act
    await app.user.selectOptions(picker, 'prod');

    // Assert
    expect(app.path()).toBe('/c/demo/p/demo/e/prod/segments');
  });

  it('Shell_always_shouldShowPersonAndNavigation', async () => {
    // Arrange
    renderApp('/c/demo/p/demo/e/dev/flags');

    // Act
    const nav = await screen.findByRole('navigation', { name: 'Sections' });
    await screen.findByRole('link', { name: 'Keys' });

    // Assert
    expect(screen.getByText('Ben Builder')).toBeInTheDocument();
    expect(Array.from(nav.querySelectorAll('a')).map((link) => link.getAttribute('href'))).toEqual([
      '/c/demo/p/demo/e/dev/flags', '/c/demo/p/demo/e/dev/segments', '/c/demo/p/demo/e/dev/client-keys', '/c/demo/p/demo/e/dev/audit',
    ]);
  });

  it('App_atRootWithOneCompany_shouldOpenItsHomeWithProductLinks', async () => {
    // Arrange
    const me = { ...Fixtures.me, companies: [{ key: 'demo', name: 'Demo Ltd', isMember: true }] };
    server.use(http.get(`${TestApiUrl}/auth/me`, () => HttpResponse.json(me)));
    const app = renderApp('/');

    // Act
    await waitFor(() => { expect(app.path()).toBe('/c/demo'); });
    await app.user.click(await screen.findByRole('link', { name: 'Production' }));

    // Assert
    expect(app.path()).toBe('/c/demo/p/demo/e/prod/flags');
  });

  it('App_atRootWithSeveralCompanies_shouldListThemLastUsedFirst', async () => {
    // Arrange
    window.localStorage.setItem('signalbox.lastCompany', 'other');
    renderApp('/');

    // Act
    const links = await screen.findAllByRole('link');

    // Assert
    expect(links.map((link) => link.textContent)).toEqual(['Other Co', 'Demo Ltd']);
    window.localStorage.clear();
  });

  it('Shell_withoutKeysManage_shouldHideKeysNav', async () => {
    // Arrange
    server.use(http.get(`${TestApiUrl}/admin/v1/companies/demo/my-access`, () => HttpResponse.json(Fixtures.myAccessViewer)));
    renderApp('/c/demo/p/demo/e/dev/flags');

    // Act
    const nav = await screen.findByRole('navigation', { name: 'Sections' });
    await screen.findByRole('link', { name: 'Audit log' });

    // Assert
    expect(Array.from(nav.querySelectorAll('a')).map((link) => link.textContent)).toEqual(['Flags', 'Segments', 'Audit log']);
  });
});
