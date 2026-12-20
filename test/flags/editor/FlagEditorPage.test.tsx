import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { components } from '../../../src/api/schema';
import { DemoDev, TestApiUrl } from '../../msw/apiUrl';
import { clone, Fixtures } from '../../msw/fixtures';
import { server } from '../../msw/server';
import { renderApp } from '../../renderApp';

type SaveBody = components['schemas']['UpdateFlagConfigRequest'];

/** Records each configuration save and answers with `respond`, which defaults to echoing the save at the next version. */
function recordSaves(respond?: (body: SaveBody) => Response): SaveBody[] {
  const saves: SaveBody[] = [];
  server.use(http.put(`${DemoDev}/flags/:flagKey/configuration`, async ({ request, params }) => {
    const body = await request.json() as SaveBody;
    saves.push(body);
    if (respond !== undefined) {
      return respond(body);
    }

    const flag = String(params['flagKey']) === 'banner-text' ? clone(Fixtures.bannerText) : clone(Fixtures.newCheckout);
    return HttpResponse.json({ ...flag, configuration: body.configuration, clientSideAvailable: body.clientSideAvailable, version: flag.version + 1 });
  }));
  return saves;
}

function problem(status: number, title: string, errors?: Record<string, string[]>): Response {
  return HttpResponse.json({ title, status, ...(errors === undefined ? {} : { errors }) }, { status });
}

async function openEditor(flagKey: string): Promise<ReturnType<typeof renderApp>> {
  const app = renderApp(`/c/demo/p/demo/e/dev/flags/${flagKey}`);
  await screen.findByRole('heading', { level: 1 });
  return app;
}

function defaultRule(): HTMLElement {
  return screen.getByRole('group', { name: 'Default rule' });
}

async function setRollout(app: ReturnType<typeof renderApp>, label: string, percent: string): Promise<void> {
  const input = within(defaultRule()).getByRole('textbox', { name: `${label} percentage` });
  await app.user.clear(input);
  await app.user.type(input, percent);
}

describe('FlagEditorPage', () => {
  afterEach(() => { vi.unstubAllGlobals(); });

  it('FlagEditorPage_raiseRolloutTo50_shouldPutWeights5000And5000', async () => {
    // Arrange
    const saves = recordSaves();
    const app = await openEditor('new-checkout');

    // Act
    await setRollout(app, 'on', '50');
    await setRollout(app, 'off', '50');
    await app.user.click(screen.getByRole('button', { name: 'Save' }));

    // Assert
    await waitFor(() => { expect(saves).toHaveLength(1); });
    expect(saves[0]?.configuration.fallthrough).toEqual({ rollout: { variations: [{ variation: 0, weight: 5000 }, { variation: 1, weight: 5000 }] } });
    expect(saves[0]?.expectedVersion).toBe(7);
    expect(await screen.findByRole('status', { name: 'Save status' })).toHaveTextContent('Saved.');
  });

  it('FlagEditorPage_addRuleCountryIsGB_shouldPutRuleWithInClause', async () => {
    // Arrange
    const saves = recordSaves();
    const app = await openEditor('banner-text');

    // Act
    await app.user.click(screen.getByRole('button', { name: 'Add rule' }));
    const rule = screen.getByRole('group', { name: 'Rule 1' });
    await app.user.type(within(rule).getByRole('textbox', { name: 'Attribute' }), 'country');
    await app.user.type(within(rule).getByRole('textbox', { name: 'Values' }), 'GB{Enter}');
    await app.user.selectOptions(within(within(rule).getByRole('group', { name: 'Rule 1 serves' })).getByRole('combobox', { name: 'Variation' }), 'uk');
    await app.user.click(screen.getByRole('button', { name: 'Save' }));

    // Assert
    await waitFor(() => { expect(saves).toHaveLength(1); });
    const rules = saves[0]?.configuration.rules ?? [];
    expect(rules).toHaveLength(1);
    expect(rules[0]?.id).not.toBe('');
    expect(rules[0]?.clauses).toEqual([{ attribute: 'country', op: 'in', values: ['GB'], negate: false }]);
    expect(rules[0]?.serve).toEqual({ variation: 1 });
  });

  it('FlagEditorPage_withRolloutNotSummingTo100_shouldDisableSaveAndShowRemaining', async () => {
    // Arrange
    const app = await openEditor('new-checkout');

    // Act
    await setRollout(app, 'on', '20');

    // Assert
    expect(within(defaultRule()).getByText('5% left to allocate.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    await setRollout(app, 'on', '20.555');
    expect(within(defaultRule()).getByRole('textbox', { name: 'on percentage' })).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });

  it('FlagEditorPage_saveWith409_shouldKeepEditsAndOfferReload', async () => {
    // Arrange
    recordSaves(() => problem(409, 'Conflict'));
    const app = await openEditor('new-checkout');
    await setRollout(app, 'on', '50');
    await setRollout(app, 'off', '50');

    // Act
    await app.user.click(screen.getByRole('button', { name: 'Save' }));

    // Assert
    const alert = await screen.findByRole('alert');
    expect(alert).toHaveTextContent('Someone else changed this since you opened it.');
    expect(within(defaultRule()).getByRole('textbox', { name: 'on percentage' })).toHaveValue('50');
    const confirm = vi.fn(() => true);
    vi.stubGlobal('confirm', confirm);
    server.use(http.get(`${DemoDev}/flags/new-checkout`, () => HttpResponse.json({ ...clone(Fixtures.newCheckout), version: 9 })));
    await app.user.click(within(alert).getByRole('button', { name: 'Reload latest' }));
    await waitFor(() => { expect(within(defaultRule()).getByRole('textbox', { name: 'on percentage' })).toHaveValue('25'); });
    expect(confirm).toHaveBeenCalledOnce();
  });

  it('FlagEditorPage_saveWith400OnClauseValues_shouldShowErrorUnderThatClause', async () => {
    // Arrange
    recordSaves(() => problem(400, 'Validation failed', { 'Configuration.Rules[0].Clauses[0].Values': ['No segment with key "beta-testers".'] }));
    const app = await openEditor('beta-dashboard');

    // Act
    await app.user.click(screen.getByRole('switch', { name: 'beta-dashboard is on' }));
    await app.user.click(screen.getByRole('button', { name: 'Save' }));

    // Assert
    const condition = within(screen.getByRole('group', { name: 'Rule 1' })).getByRole('group', { name: 'Condition 1' });
    expect(await within(condition).findByText('No segment with key "beta-testers".')).toBeInTheDocument();
    expect(screen.getByRole('alert')).toHaveTextContent('Some values need fixing.');
    expect(within(screen.getByRole('alert')).queryByRole('listitem')).toBeNull();
  });

  it('FlagEditorPage_saveWith400UnknownPath_shouldShowInSummary', async () => {
    // Arrange
    recordSaves(() => problem(400, 'Validation failed', { 'Configuration.Salt': ['Salt is too long.'], ExpectedVersion: ['Must be positive.'] }));
    const app = await openEditor('banner-text');

    // Act
    await app.user.click(screen.getByRole('switch', { name: 'banner-text is on' }));
    await app.user.click(screen.getByRole('button', { name: 'Save' }));

    // Assert
    const alert = await screen.findByRole('alert');
    expect(within(alert).getAllByRole('listitem').map((item) => item.textContent)).toEqual(['Salt is too long.', 'expectedVersion: Must be positive.']);
  });

  it('FlagEditorPage_segmentMatch_shouldOfferEnvironmentSegments', async () => {
    // Arrange
    const app = await openEditor('beta-dashboard');
    const rule = screen.getByRole('group', { name: 'Rule 1' });
    await app.user.click(within(rule).getByRole('button', { name: 'Remove beta-testers' }));
    expect(within(rule).getByText('Add at least one value.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();

    // Act
    const select = within(rule).getByRole('combobox', { name: 'Add segment' });
    await waitFor(() => { expect(within(select).getByRole('option', { name: 'Beta testers (beta-testers)' })).toBeInTheDocument(); });
    await app.user.selectOptions(select, 'beta-testers');

    // Assert
    expect(within(rule).getByRole('button', { name: 'Remove beta-testers' })).toBeInTheDocument();
    expect(within(select).queryByRole('option', { name: 'Beta testers (beta-testers)' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });

  it('FlagEditorPage_turnOffThenSave_shouldPutOnFalse', async () => {
    // Arrange
    const saves = recordSaves();
    const app = await openEditor('new-checkout');

    // Act
    await app.user.click(screen.getByRole('switch', { name: 'new-checkout is on' }));
    await app.user.click(screen.getByRole('button', { name: 'Save' }));

    // Assert
    await waitFor(() => { expect(saves).toHaveLength(1); });
    expect(saves[0]).toEqual({ configuration: { ...clone(Fixtures.newCheckout).configuration, on: false }, clientSideAvailable: true, expectedVersion: 7 });
    expect(await screen.findByRole('switch', { name: 'new-checkout is off' })).not.toBeChecked();
  });

  it('FlagEditorPage_beforeAnyEdit_shouldDisableSaveAndDiscard', async () => {
    // Arrange
    const app = await openEditor('new-checkout');

    // Assert
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Discard changes' })).toBeDisabled();
    await app.user.click(screen.getByRole('switch', { name: 'new-checkout is on' }));
    await app.user.click(screen.getByRole('button', { name: 'Discard changes' }));
    expect(screen.getByRole('switch', { name: 'new-checkout is on' })).toBeChecked();
  });

  it('FlagEditorPage_addTargetAndPrerequisite_shouldPutThem', async () => {
    // Arrange
    const saves = recordSaves();
    const app = await openEditor('new-checkout');

    // Act
    await app.user.type(screen.getByRole('textbox', { name: 'Targets for on' }), 'user-chen{Enter}');
    await app.user.click(screen.getByRole('button', { name: 'Add prerequisite' }));
    const prerequisite = screen.getByRole('group', { name: 'Prerequisite 1' });
    await app.user.type(within(prerequisite).getByRole('combobox', { name: 'Flag' }), 'banner-text');
    const variation = within(prerequisite).getByRole('combobox', { name: 'Variation' });
    await waitFor(() => { expect(within(variation).getByRole('option', { name: 'uk' })).toBeInTheDocument(); });
    await app.user.selectOptions(variation, 'uk');
    await app.user.click(screen.getByRole('button', { name: 'Save' }));

    // Assert
    await waitFor(() => { expect(saves).toHaveLength(1); });
    expect(saves[0]?.configuration.targets).toEqual([{ variation: 0, keys: ['user-chen'] }]);
    expect(saves[0]?.configuration.prerequisites).toEqual([{ flagKey: 'banner-text', variation: 1 }]);
  });

  it('FlagEditorPage_withUnknownFlag_shouldShowNotFound', async () => {
    // Act
    renderApp('/c/demo/p/demo/e/dev/flags/missing');

    // Assert
    expect(await screen.findByRole('alert')).toHaveTextContent('Not Found');
  });

  it('FlagEditorPage_reopenedWithStaleCache_shouldShowFreshVersion', async () => {
    // Arrange
    const app = renderApp('/c/demo/p/demo/e/dev/flags');
    await app.user.click(await screen.findByRole('link', { name: 'new-checkout' }));
    await screen.findByRole('switch', { name: 'new-checkout is on' });
    await app.user.click(screen.getByRole('link', { name: 'Back to flags' }));
    server.use(http.get(`${DemoDev}/flags/new-checkout`, () => HttpResponse.json({ ...clone(Fixtures.newCheckout), configuration: { ...clone(Fixtures.newCheckout).configuration, on: false }, version: 8 })));

    // Act
    await app.user.click(await screen.findByRole('link', { name: 'new-checkout' }));

    // Assert
    expect(await screen.findByRole('switch', { name: 'new-checkout is off' })).not.toBeChecked();
  });

  it('FlagEditorPage_saveWith400OnRuleList_shouldShowItUnderRules', async () => {
    // Arrange
    recordSaves(() => problem(400, 'Validation failed', { 'Configuration.Rules': ['Rule ids must be unique.'] }));
    const app = await openEditor('beta-dashboard');

    // Act
    await app.user.click(screen.getByRole('switch', { name: 'beta-dashboard is on' }));
    await app.user.click(screen.getByRole('button', { name: 'Save' }));

    // Assert
    const rules = screen.getByRole('region', { name: 'Rules' });
    expect(await within(rules).findByText('Rule ids must be unique.')).toBeInTheDocument();
  });

  it('FlagEditorPage_forViewer_shouldDisableSaveAndSayWhy', async () => {
    // Arrange
    server.use(http.get(`${TestApiUrl}/admin/v1/companies/demo/my-access`, () => HttpResponse.json(Fixtures.myAccessViewer)));

    // Act
    renderApp('/c/demo/p/demo/e/dev/flags/new-checkout');

    // Assert
    expect(await screen.findByText('You can view this flag but not change it here.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    expect(screen.getByRole('switch', { name: 'new-checkout is on' })).toBeDisabled();
    expect(screen.queryByRole('link', { name: 'Edit definition' })).not.toBeInTheDocument();
  });
});
