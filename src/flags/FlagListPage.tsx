import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { ApiErrorBanner } from '../components/ApiErrorBanner';
import { Pager } from '../components/Pager';
import { useDebouncedValue } from '../components/useDebouncedValue';
import { CreateFlagDialog } from './create/CreateFlagDialog';
import { FlagTable } from './FlagTable';
import { useEnvironmentParams } from './useEnvironmentParams';
import { FlagPageSize, useFlagList } from './useFlagList';
import { useToggleFlag } from './useToggleFlag';
import { useEnvironmentSchedule } from '../schedule/useEnvironmentSchedule';
import { useEnvironmentUsage } from '../usage/useEnvironmentUsage';
import './FlagListPage.css';
import { Can } from '../access/Can';
import { useCan } from '../access/useCan';

/** The environment's flags: search, paging, and an On switch per flag (demo step 2). */
export function FlagListPage(): ReactNode {
  const { company, product, env } = useEnvironmentParams();
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const search = useDebouncedValue(searchText.trim(), 300);
  const list = useFlagList(product, env, search, page);
  const toggle = useToggleFlag(product, env);
  const usage = useEnvironmentUsage(product, env);
  const schedule = useEnvironmentSchedule(product, env);
  const nextChanges = useMemo(() => {
    const next = new Map<string, string>();
    schedule.data?.changes.forEach((change) => { if (!next.has(change.flagKey)) { next.set(change.flagKey, change.runAt); } });
    return next;
  }, [schedule.data]);
  const usageByKey = useMemo(() => new Map(usage.data?.flags.map((flag) => [flag.key, flag]) ?? []), [usage.data]);
  const [creating, setCreating] = useState(false);
  const canToggle = useCan('flags.write');

  return (
    <section>
      <div className="page-heading">
        <h1>Flags</h1>
        <input
          type="search"
          aria-label="Search flags"
          placeholder="Search by key or name"
          value={searchText}
          onChange={(event) => { setSearchText(event.target.value); setPage(1); }}
        />
        <Can capability="flags.create"><button type="button" className="primary" onClick={() => { setCreating(true); }}>New flag</button></Can>
      </div>
      <ApiErrorBanner error={toggle.error ?? list.error} />
      {list.data === undefined
        ? <p className="page-status">{list.isError ? '' : 'Loading flags…'}</p>
        : (
          <>
            <FlagTable
              flags={list.data.items}
              basePath={`/c/${company}/p/${product}/e/${env}/flags`}
              savingKey={toggle.isPending ? toggle.variables.flagKey : null}
              onToggle={(flagKey, on) => { toggle.mutate({ flagKey, on }); }}
              usage={usageByKey}
              nextChanges={nextChanges}
              canToggle={canToggle}
            />
            {list.data.items.length === 0 && <p className="page-status">No flags match.</p>}
            <Pager page={page} pageSize={FlagPageSize} totalCount={list.data.totalCount} onPage={setPage} />
          </>
        )}
      {creating && <CreateFlagDialog product={product} env={env} onClose={() => { setCreating(false); }} />}
    </section>
  );
}
