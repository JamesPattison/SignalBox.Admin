import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import type { components } from '../../src/api/schema';
import { toUtcIso } from '../../src/schedule/toUtcIso';
import { DemoDev, DemoProd } from '../msw/apiUrl';
import { server } from '../msw/server';
import { renderApp } from '../renderApp';

type Change = components['schemas']['ScheduledChangeResponse'];

interface Post {
  path: string;
  body: unknown;
  confirm: string | null;
}

function change(id: number, status: string, extra: Partial<Change> = {}): Change {
  return {
    id, flagKey: 'new-checkout', runAt: '2026-12-20T14:00:00Z', status, on: true,
    createdAt: '2026-12-19T10:00:00Z', createdBy: 'admin@example.test', ...extra,
  };
}

const PlanId = '7a4c0a3e-0000-4000-8000-000000000001';

const SampleSchedule: Change[] = [
  change(5, 'pending'),
  change(6, 'pending', { on: null, planId: PlanId, step: 1, fallthrough: { rollout: { variations: [{ variation: 0, weight: 1000 }, { variation: 1, weight: 9000 }] } } }),
  change(7, 'pending', { on: null, planId: PlanId, step: 2, runAt: '2026-12-20T15:00:00Z', fallthrough: { variation: 0 } }),
  change(3, 'applied', { completedAt: '2026-12-19T09:00:00Z' }),
  change(2, 'failed', { on: false, error: 'A segment no longer exists.' }),
  change(1, 'cancelled'),
];

/** Records every POST under `root`, answering 428 without the confirm header in Production. */
function recordPosts(root: string): Post[] {
  const posts: Post[] = [];
  server.use(http.post(`${root}/*`, async ({ request }) => {
    const confirm = request.headers.get('X-Confirm-Environment');
    posts.push({ path: new URL(request.url).pathname, body: await request.json(), confirm });
    if (root === DemoProd && confirm !== 'prod') {
      return HttpResponse.json({ title: 'Confirm the environment', status: 428, environmentKey: 'prod', environmentName: 'Production' }, { status: 428 });
    }

    return HttpResponse.json(request.url.includes('/rollout') || request.url.includes('/cancel') ? { changes: [change(9, 'pending')] } : change(9, 'pending'));
  }));
  return posts;
}

async function scheduleCard(path = '/c/demo/p/demo/e/dev/flags/new-checkout'): Promise<{ app: ReturnType<typeof renderApp>; card: HTMLElement }> {
  const app = renderApp(path);
  const card = await screen.findByRole('region', { name: 'Schedule' });
  return { app, card };
}

describe('Schedule', () => {
  it('ScheduleCard_shouldListPendingWithCancelAndHistoryWithStatus', async () => {
    // Arrange
    server.use(http.get(`${DemoDev}/flags/new-checkout/schedule`, () => HttpResponse.json({ changes: SampleSchedule })));

    // Act
    const { card } = await scheduleCard();
    const pending = await within(card).findByRole('list', { name: 'Pending changes' });

    // Assert
    const items = within(pending).getAllByRole('listitem');
    expect(items).toHaveLength(3);
    expect(items[0]).toHaveTextContent('Turn on');
    expect(items[1]).toHaveTextContent('Step 1: Serve on to 10%');
    expect(items[2]).toHaveTextContent('Step 2: Serve on by default');
    expect(within(items[0] as HTMLElement).getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
    const history = within(card).getByRole('list', { name: 'Recent changes' });
    expect(history).toHaveTextContent('Applied');
    expect(history).toHaveTextContent('Failed: A segment no longer exists.');
    expect(history).toHaveTextContent('Cancelled');
  });

  it('ScheduleCard_cancelPlanStep_shouldCancelLaterStepsToo', async () => {
    // Arrange
    server.use(http.get(`${DemoDev}/flags/new-checkout/schedule`, () => HttpResponse.json({ changes: SampleSchedule })));
    const posts = recordPosts(DemoDev);
    const { app, card } = await scheduleCard();
    const pending = await within(card).findByRole('list', { name: 'Pending changes' });

    // Act
    await app.user.click(within(within(pending).getAllByRole('listitem')[1] as HTMLElement).getByRole('button', { name: 'Cancel this and later steps' }));

    // Assert
    await waitFor(() => { expect(posts).toEqual([{ path: '/admin/v1/companies/demo/products/demo/environments/dev/flags/new-checkout/schedule/6/cancel', body: { laterSteps: true }, confirm: null }]); });
  });

  it('ScheduleChangeDialog_turnOff_shouldPostRunAtInUtcAndOn', async () => {
    // Arrange
    const posts = recordPosts(DemoDev);
    const { app, card } = await scheduleCard();
    await app.user.click(within(card).getByRole('button', { name: 'Schedule a change' }));
    const dialog = await screen.findByRole('dialog', { name: 'Schedule a change' });

    // Act
    fireEvent.change(within(dialog).getByLabelText('When'), { target: { value: '2026-12-20T14:00' } });
    await app.user.click(within(dialog).getByRole('radio', { name: 'Turn off' }));
    await app.user.click(within(dialog).getByRole('button', { name: 'Schedule' }));

    // Assert
    await waitFor(() => { expect(posts).toHaveLength(1); });
    expect(posts[0]).toEqual({ path: '/admin/v1/companies/demo/products/demo/environments/dev/flags/new-checkout/schedule', body: { runAt: toUtcIso('2026-12-20T14:00'), on: false }, confirm: null });
    await waitFor(() => { expect(screen.queryByRole('dialog')).toBeNull(); });
  });

  it('ScheduleChangeDialog_serveVariation_shouldPostFallthrough', async () => {
    // Arrange
    const posts = recordPosts(DemoDev);
    const { app, card } = await scheduleCard();
    await app.user.click(within(card).getByRole('button', { name: 'Schedule a change' }));
    const dialog = await screen.findByRole('dialog', { name: 'Schedule a change' });

    // Act
    fireEvent.change(within(dialog).getByLabelText('When'), { target: { value: '2026-12-20T14:00' } });
    await app.user.click(within(dialog).getByRole('radio', { name: 'Serve a variation by default' }));
    await app.user.selectOptions(within(dialog).getByRole('combobox', { name: 'Variation' }), 'off');
    await app.user.click(within(dialog).getByRole('button', { name: 'Schedule' }));

    // Assert
    await waitFor(() => { expect(posts).toHaveLength(1); });
    expect(posts[0]?.body).toEqual({ runAt: toUtcIso('2026-12-20T14:00'), fallthrough: { variation: 1 } });
  });

  it('RolloutPlanDialog_preset_shouldPreviewStepsAndPostThePlan', async () => {
    // Arrange
    const posts = recordPosts(DemoDev);
    const { app, card } = await scheduleCard();
    await app.user.click(within(card).getByRole('button', { name: 'Progressive rollout' }));
    const dialog = await screen.findByRole('dialog', { name: 'Progressive rollout' });

    // Act
    fireEvent.change(within(dialog).getByLabelText('Start'), { target: { value: '2026-12-20T09:00' } });
    await app.user.selectOptions(within(dialog).getByRole('combobox', { name: 'Interval' }), '15 minutes');
    const preview = within(dialog).getByRole('list', { name: 'Steps preview' });
    await app.user.click(within(dialog).getByRole('button', { name: 'Schedule rollout' }));

    // Assert
    expect(within(preview).getAllByRole('listitem').map((item) => item.textContent.split(' · ')[1])).toEqual(['on to 10%', 'on to 25%', 'on to 50%', 'on to 100%']);
    await waitFor(() => { expect(posts).toHaveLength(1); });
    const start = new Date(2026, 11, 20, 9, 0).getTime();
    expect(posts[0]).toEqual({
      path: '/admin/v1/companies/demo/products/demo/environments/dev/flags/new-checkout/schedule/rollout',
      body: {
        variation: 0, baselineVariation: 1, turnOn: false,
        steps: [10, 25, 50, 100].map((percent, index) => ({ runAt: new Date(start + index * 15 * 60_000).toISOString(), percent })),
      },
      confirm: null,
    });
  });

  it('RolloutPlanDialog_withFallingSteps_shouldNotSave', async () => {
    // Arrange
    const posts = recordPosts(DemoDev);
    const { app, card } = await scheduleCard();
    await app.user.click(within(card).getByRole('button', { name: 'Progressive rollout' }));
    const dialog = await screen.findByRole('dialog', { name: 'Progressive rollout' });

    // Act
    const steps = within(dialog).getByRole('textbox', { name: 'Steps (%)' });
    await app.user.clear(steps);
    await app.user.type(steps, '50, 25');

    // Assert
    expect(within(dialog).getByRole('button', { name: 'Schedule rollout' })).toBeDisabled();
    expect(within(dialog).getByText(/must rise/)).toBeInTheDocument();
    expect(posts).toHaveLength(0);
  });

  it('ScheduleChangeDialog_inProduction_shouldAskForConfirmationThenSendHeader', async () => {
    // Arrange
    const posts = recordPosts(DemoProd);
    const { app, card } = await scheduleCard('/c/demo/p/demo/e/prod/flags/new-checkout');
    await app.user.click(within(card).getByRole('button', { name: 'Schedule a change' }));
    const dialog = await screen.findByRole('dialog', { name: 'Schedule a change' });
    fireEvent.change(within(dialog).getByLabelText('When'), { target: { value: '2026-12-20T14:00' } });

    // Act
    await app.user.click(within(dialog).getByRole('button', { name: 'Schedule' }));
    const confirmation = await screen.findByRole('dialog', { name: 'Confirm the environment' });
    await app.user.type(within(confirmation).getByRole('textbox', { name: 'Environment name' }), 'Production');
    await app.user.click(within(confirmation).getByRole('button', { name: 'Save to Production' }));

    // Assert
    await waitFor(() => { expect(posts.map((post) => post.confirm)).toEqual(['prod']); });
  });

  it('FlagTable_withPendingChange_shouldShowNextBadge', async () => {
    // Arrange
    server.use(http.get(`${DemoDev}/schedule`, () => HttpResponse.json({ changes: [change(5, 'pending')] })));

    // Act
    renderApp('/c/demo/p/demo/e/dev/flags');
    const table = await screen.findByRole('table', { name: 'Flags' });

    // Assert
    const row = await within(table).findByRole('row', { name: /new-checkout/ });
    expect(await within(row).findByText(/^Next: /)).toBeInTheDocument();
    expect(within(within(table).getByRole('row', { name: /banner-text/ })).queryByText(/^Next: /)).toBeNull();
  });
});
