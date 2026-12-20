import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { signInNavigation } from '../../src/auth/redirectToSignIn';
import { TestApiUrl } from '../msw/apiUrl';
import { server } from '../msw/server';
import { renderApp } from '../renderApp';

describe('AuthGate', () => {
  afterEach(() => { vi.restoreAllMocks(); });

  it('AuthGate_whenSignedOut_shouldSendToSignInWithReturnUrl', async () => {
    // Arrange
    const assign = vi.spyOn(signInNavigation, 'assign').mockImplementation(() => undefined);
    window.history.pushState({}, '', '/c/demo/p/demo/e/dev/flags?search=new');
    server.use(http.get(`${TestApiUrl}/auth/me`, () => HttpResponse.json({ title: 'Unauthorized', status: 401 }, { status: 401 })));

    // Act
    renderApp('/c/demo/p/demo/e/dev/flags?search=new');

    // Assert
    await waitFor(() => { expect(assign).toHaveBeenCalledWith('/auth/sign-in?returnUrl=%2Fc%2Fdemo%2Fp%2Fdemo%2Fe%2Fdev%2Fflags%3Fsearch%3Dnew'); });
  });

  it('AuthGate_forPendingIdentity_shouldShowNoAccessMessageAndEmail', async () => {
    // Arrange
    server.use(http.get(`${TestApiUrl}/auth/me`, () => HttpResponse.json({ person: null, signedInEmail: 'new@example.com', companies: [] })));

    // Act
    renderApp('/');

    // Assert
    expect(await screen.findByText("You don't have access to Signalbox yet.")).toBeInTheDocument();
    expect(screen.getByText("Ask your company's admin for an invitation.")).toBeInTheDocument();
    expect(screen.getByText('new@example.com')).toBeInTheDocument();
  });
});
