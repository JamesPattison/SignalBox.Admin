import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import type { components } from '../../../src/api/schema';
import { DemoDev } from '../../msw/apiUrl';
import { clone, Fixtures } from '../../msw/fixtures';
import { server } from '../../msw/server';
import { renderApp } from '../../renderApp';

type CreateBody = components['schemas']['CreateFlagRequest'];

function recordCreates(respond?: () => Response): CreateBody[] {
  const creates: CreateBody[] = [];
  server.use(http.post(`${DemoDev}/flags`, async ({ request }) => {
    const body = await request.json() as CreateBody;
    creates.push(body);
    return respond?.() ?? HttpResponse.json({ ...clone(Fixtures.newCheckout), key: body.key, name: body.name, version: 1 });
  }));
  return creates;
}

async function openDialog(): Promise<{ app: ReturnType<typeof renderApp>; dialog: HTMLElement }> {
  const app = renderApp('/c/demo/p/demo/e/dev/flags');
  await app.user.click(await screen.findByRole('button', { name: 'New flag' }));
  return { app, dialog: screen.getByRole('dialog', { name: 'New flag' }) };
}

describe('CreateFlagDialog', () => {
  it('CreateFlagDialog_booleanDefaults_shouldPostTrueFalseVariations', async () => {
    // Arrange
    const creates = recordCreates();
    const { app, dialog } = await openDialog();

    // Act
    await app.user.type(within(dialog).getByRole('textbox', { name: 'Key' }), 'dark-mode');
    await app.user.type(within(dialog).getByRole('textbox', { name: 'Name' }), 'Dark mode');
    await app.user.click(within(dialog).getByRole('button', { name: 'Create flag' }));

    // Assert
    await waitFor(() => { expect(creates).toHaveLength(1); });
    expect(creates[0]).toEqual({
      key: 'dark-mode', name: 'Dark mode', description: '', kind: 'Boolean',
      variations: [{ value: true, name: 'on' }, { value: false, name: 'off' }], defaultVariation: 1, clientSideAvailable: false,
    });
    await waitFor(() => { expect(app.path()).toBe('/c/demo/p/demo/e/dev/flags/dark-mode'); });
  });

  it('CreateFlagDialog_with400OnKey_shouldShowErrorUnderKey', async () => {
    // Arrange
    recordCreates(() => HttpResponse.json({ title: 'Validation failed', status: 400, errors: { Key: ['A flag with key "dark-mode" already exists.'] } }, { status: 400 }));
    const { app, dialog } = await openDialog();
    await app.user.type(within(dialog).getByRole('textbox', { name: 'Key' }), 'dark-mode');
    await app.user.type(within(dialog).getByRole('textbox', { name: 'Name' }), 'Dark mode');

    // Act
    await app.user.click(within(dialog).getByRole('button', { name: 'Create flag' }));

    // Assert
    const key = within(dialog).getByRole('textbox', { name: 'Key' });
    await waitFor(() => { expect(key).toHaveAccessibleDescription('A flag with key "dark-mode" already exists.'); });
    expect(app.path()).toBe('/c/demo/p/demo/e/dev/flags');
  });

  it('CreateFlagDialog_withJsonKindAndBadJson_shouldSayInvalidAndNotSubmit', async () => {
    // Arrange
    const creates = recordCreates();
    const { app, dialog } = await openDialog();
    await app.user.type(within(dialog).getByRole('textbox', { name: 'Key' }), 'theme');
    await app.user.type(within(dialog).getByRole('textbox', { name: 'Name' }), 'Theme');

    // Act
    await app.user.selectOptions(within(dialog).getByRole('combobox', { name: 'Kind' }), 'Json');
    await app.user.type(within(dialog).getByRole('textbox', { name: 'Value of variation 1' }), '{{"a": 1}');
    await app.user.type(within(dialog).getByRole('textbox', { name: 'Value of variation 2' }), '{{"a": 2');

    // Assert
    expect(within(dialog).getByRole('textbox', { name: 'Value of variation 2' })).toHaveAccessibleDescription('Enter valid JSON, such as {"theme": "dark"}.');
    expect(within(dialog).getByRole('button', { name: 'Create flag' })).toBeDisabled();
    expect(creates).toHaveLength(0);
  });

  it('CreateFlagDialog_withStringKind_shouldPostTypedVariationsAndAddedOne', async () => {
    // Arrange
    const creates = recordCreates();
    const { app, dialog } = await openDialog();
    await app.user.type(within(dialog).getByRole('textbox', { name: 'Key' }), 'greeting');
    await app.user.type(within(dialog).getByRole('textbox', { name: 'Name' }), 'Greeting');
    await app.user.selectOptions(within(dialog).getByRole('combobox', { name: 'Kind' }), 'String');

    // Act
    await app.user.click(within(dialog).getByRole('button', { name: 'Add variation' }));
    for (const [index, text] of ['Hello', 'Hi', 'Hey'].entries()) {
      await app.user.type(within(dialog).getByRole('textbox', { name: `Value of variation ${String(index + 1)}` }), text);
    }
    await app.user.selectOptions(within(dialog).getByRole('combobox', { name: 'Default variation' }), '2');
    await app.user.click(within(dialog).getByRole('checkbox', { name: 'Available to browsers (client-side keys)' }));
    await app.user.click(within(dialog).getByRole('button', { name: 'Create flag' }));

    // Assert
    await waitFor(() => { expect(creates).toHaveLength(1); });
    expect(creates[0]?.variations).toEqual([{ value: 'Hello' }, { value: 'Hi' }, { value: 'Hey' }]);
    expect(creates[0]?.defaultVariation).toBe(2);
    expect(creates[0]?.clientSideAvailable).toBe(true);
  });

  it('CreateFlagDialog_cancel_shouldCloseWithoutPosting', async () => {
    // Arrange
    const creates = recordCreates();
    const { app, dialog } = await openDialog();

    // Act
    await app.user.click(within(dialog).getByRole('button', { name: 'Cancel' }));

    // Assert
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(creates).toHaveLength(0);
  });
});
