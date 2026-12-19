import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { components } from '../api/schema';
import { Switch } from '../components/Switch';

/** What the table shows and does. */
interface FlagTableProps {
  /** The flags on this page. */
  flags: components['schemas']['FlagSummaryResponse'][];
  /** Where flag links point: `/{project}/{env}/flags`. */
  basePath: string;
  /** The flag being saved, whose switch is disabled. */
  savingKey: string | null;
  /** Called when a switch is used. */
  onToggle: (flagKey: string, on: boolean) => void;
}

/** The flag list's table: key (a link), name, kind, browser availability and the On switch. */
export function FlagTable({ flags, basePath, savingKey, onToggle }: FlagTableProps): ReactNode {
  return (
    <table className="data-table" aria-label="Flags">
      <thead>
        <tr><th scope="col">Key</th><th scope="col">Name</th><th scope="col">Kind</th><th scope="col">Browsers</th><th scope="col">On</th></tr>
      </thead>
      <tbody>
        {flags.map((flag) => (
          <tr key={flag.key}>
            <td><Link to={`${basePath}/${flag.key}`}>{flag.key}</Link></td>
            <td>{flag.name}</td>
            <td>{flag.kind}</td>
            <td>{flag.clientSideAvailable ? 'Served' : 'Not served'}</td>
            <td>
              <Switch
                checked={flag.on}
                label={`${flag.key} is ${flag.on ? 'on' : 'off'}`}
                disabled={savingKey === flag.key}
                onChange={(on) => { onToggle(flag.key, on); }}
              />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
