import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '../renderApp';

describe('Shell', () => {
  it('Shell_withProjects_shouldListEnvironmentsOfCurrentProject', async () => {
    // Arrange
    renderApp('/demo/dev/flags');

    // Act
    await screen.findByRole('option', { name: 'Production' });
    const picker = screen.getByRole('combobox', { name: 'Environment' });

    // Assert
    expect(Array.from((picker as HTMLSelectElement).options).map((option) => option.text)).toEqual(['Development', 'Production']);
    expect(picker).toHaveValue('dev');
  });

  it('Shell_onEnvironmentChange_shouldNavigateToSamePageInNewEnvironment', async () => {
    // Arrange
    const app = renderApp('/demo/dev/segments');
    await screen.findByRole('option', { name: 'Production' });
    const picker = screen.getByRole('combobox', { name: 'Environment' });

    // Act
    await app.user.selectOptions(picker, 'prod');

    // Assert
    expect(app.path()).toBe('/demo/prod/segments');
  });

  it('Shell_always_shouldShowDevelopmentBadgeAndNavigation', async () => {
    // Arrange
    renderApp('/demo/dev/flags');

    // Act
    const nav = await screen.findByRole('navigation', { name: 'Sections' });

    // Assert
    expect(screen.getByText('Development sign-in')).toBeInTheDocument();
    expect(Array.from(nav.querySelectorAll('a')).map((link) => link.getAttribute('href'))).toEqual([
      '/demo/dev/flags', '/demo/dev/segments', '/demo/dev/client-keys', '/demo/dev/audit',
    ]);
  });

  it('App_atRoot_shouldRedirectToFirstProjectsFirstEnvironmentFlags', async () => {
    // Arrange
    const app = renderApp('/');

    // Act
    await waitFor(() => { expect(app.path()).toBe('/demo/dev/flags'); });

    // Assert
    expect(await screen.findByRole('combobox', { name: 'Environment' })).toHaveValue('dev');
  });
});
