import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it } from 'vitest';
import { TestApiUrl } from '../msw/apiUrl';
import { Fixtures } from '../msw/fixtures';
import { server } from '../msw/server';
import { renderApp } from '../renderApp';

function useCompanies(count: number): void {
  const companies = Array.from({ length: count }, (_, index) => ({ key: `c${String(index)}`, name: `Company ${String.fromCharCode(90 - index)}`, isMember: true }));
  server.use(http.get(`${TestApiUrl}/auth/me`, () => HttpResponse.json({ ...Fixtures.me, companies })));
}

async function openSwitcher(app: ReturnType<typeof renderApp>, current: string): Promise<HTMLElement> {
  await app.user.click(await screen.findByRole('button', { name: current }));
  return screen.getByRole('listbox', { name: 'Companies' });
}

describe('CompanySwitcher', () => {
  afterEach(() => { window.localStorage.clear(); });

  it('CompanySwitcher_open_shouldListCompaniesAlphabetically', async () => {
    // Arrange
    useCompanies(3);
    const app = renderApp('/c/c0');

    // Act
    const list = await openSwitcher(app, 'Company Z');

    // Assert
    expect(within(list).getAllByRole('button').map((button) => button.textContent)).toEqual(['Company X', 'Company Y', 'Company Z']);
  });

  it('CompanySwitcher_withEightCompanies_shouldNotShowFilter', async () => {
    // Arrange
    useCompanies(8);
    const app = renderApp('/c/c0');

    // Act
    await openSwitcher(app, 'Company Z');

    // Assert
    expect(screen.queryByRole('textbox', { name: 'Filter companies' })).not.toBeInTheDocument();
  });

  it('CompanySwitcher_withNineCompanies_shouldShowFilter', async () => {
    // Arrange
    useCompanies(9);
    const app = renderApp('/c/c0');

    // Act
    await openSwitcher(app, 'Company Z');
    await app.user.type(screen.getByRole('textbox', { name: 'Filter companies' }), 'z');

    // Assert
    expect(within(screen.getByRole('listbox')).getAllByRole('button').map((button) => button.textContent)).toEqual(['Company Z']);
  });

  it('CompanySwitcher_choose_shouldOpenCompanyHomeRememberItAndNotPost', async () => {
    // Arrange
    const posts: string[] = [];
    server.use(http.post(`${TestApiUrl}/*`, ({ request }) => { posts.push(request.url); return new HttpResponse(null, { status: 204 }); }));
    const app = renderApp('/c/demo/p/demo/e/dev/flags');
    const list = await openSwitcher(app, 'Demo Ltd');

    // Act
    await app.user.click(within(list).getByRole('button', { name: 'Other Co' }));

    // Assert
    expect(app.path()).toBe('/c/other');
    expect(window.localStorage.getItem('signalbox.lastCompany')).toBe('other');
    expect(posts).toEqual([]);
  });

  it('CompanySwitcher_forStaff_shouldMarkStaffViewAndShowBanner', async () => {
    // Arrange
    server.use(http.get(`${TestApiUrl}/auth/me`, () => HttpResponse.json(Fixtures.meStaff)));
    const app = renderApp('/c/demo');

    // Act
    const list = await openSwitcher(app, 'Demo Ltd');

    // Assert
    expect(within(list).getByRole('button', { name: 'Other Co Staff view' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent("Staff view: you're seeing Demo Ltd as Pattisoft staff.");
  });
});
