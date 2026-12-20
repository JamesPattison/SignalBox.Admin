import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { components } from '../api/schema';
import { Switch } from '../components/Switch';
import { formatLastUsed } from '../usage/formatLastUsed';
import { NextChangeBadge } from '../schedule/NextChangeBadge';
import { UsageBadge } from '../usage/UsageBadge';

/** What the table shows and does. */
interface FlagTableProps {
  /** The flags on this page. */
  flags: components['schemas']['FlagSummaryResponse'][];
  /** Where flag links point: `/{product}/{env}/flags`. */
  basePath: string;
  /** The flag being saved, whose switch is disabled. */
  savingKey: string | null;
  /** Called when a switch is used. */
  onToggle: (flagKey: string, on: boolean) => void;
  /** False when the person may not change flags here: the switches are disabled. */
  canToggle?: boolean;
  /** Each flag's usage by key, once loaded. */
  usage?: ReadonlyMap<string, components['schemas']['FlagUsageSummaryResponse']>;
  /** Each flag's next scheduled change time (UTC ISO) by key. */
  nextChanges?: ReadonlyMap<string, string>;
}

/** The flag list's table: key (a link), name, kind, browser availability, last read (with a usage badge) and the On switch. */
export function FlagTable({ flags, basePath, savingKey, onToggle, usage, nextChanges, canToggle = true }: FlagTableProps): ReactNode {
  return (
    <table className="data-table" aria-label="Flags">
      <thead>
        <tr><th scope="col">Key</th><th scope="col">Name</th><th scope="col">Kind</th><th scope="col">Browsers</th><th scope="col">Last used</th><th scope="col">On</th></tr>
      </thead>
      <tbody>
        {flags.map((flag) => (
          <tr key={flag.key}>
            <td>
              <Link to={`${basePath}/${flag.key}`}>{flag.key}</Link>
              {nextChanges?.has(flag.key) === true && <NextChangeBadge runAt={nextChanges.get(flag.key) ?? ''} />}
            </td>
            <td>{flag.name}</td>
            <td>{flag.kind}</td>
            <td>{flag.clientSideAvailable ? 'Served' : 'Not served'}</td>
            <td><LastUsed usage={usage?.get(flag.key)} /></td>
            <td>
              <Switch
                checked={flag.on}
                label={`${flag.key} is ${flag.on ? 'on' : 'off'}`}
                disabled={!canToggle || savingKey === flag.key}
                onChange={(on) => { onToggle(flag.key, on); }}
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** A flag's last read and usage badge; blank until usage loads. */
function LastUsed({ usage }: { usage: components['schemas']['FlagUsageSummaryResponse'] | undefined }): ReactNode {
  if (usage === undefined) {
    return null;
  }

  return <>{formatLastUsed(usage.lastUsedAt)}<UsageBadge status={usage.status} /></>;
}
