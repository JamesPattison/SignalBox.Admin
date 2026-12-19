import type { ReactNode } from 'react';
import { TextField } from '../../components/TextField';
import type { FieldErrors } from '../../forms/fieldErrors';
import { ClientSideToggle } from '../editor/ClientSideToggle';
import type { FlagKindName } from '../variations/flagKinds';
import { FlagKindNames } from '../variations/flagKinds';
import { VariationsFields } from '../variations/VariationsFields';
import type { CreateDraft } from './createDraft';
import { withKind } from './createDraft';

/** The create form's fields. */
export function CreateFlagFields({ draft, onChange, errors }: { draft: CreateDraft; onChange: (draft: CreateDraft) => void; errors: FieldErrors }): ReactNode {
  const set = (patch: Partial<CreateDraft>): void => { onChange({ ...draft, ...patch }); };
  return (
    <>
      <TextField label="Key" value={draft.key} placeholder="such as new-checkout" onChange={(key) => { set({ key }); }} messages={errors.at('key')} />
      <TextField label="Name" value={draft.name} onChange={(name) => { set({ name }); }} messages={errors.at('name')} />
      <TextField label="Description" multiline value={draft.description} onChange={(description) => { set({ description }); }} messages={errors.at('description')} />
      <label className="editor-field">
        <span>Kind</span>
        <select aria-label="Kind" value={draft.kind} onChange={(event) => { onChange(withKind(draft, event.target.value as FlagKindName)); }}>
          {FlagKindNames.map((kind) => <option key={kind} value={kind}>{kind}</option>)}
        </select>
      </label>
      <VariationsFields kind={draft.kind} rows={draft.rows} onChange={(rows) => { set({ rows, defaultVariation: Math.min(draft.defaultVariation, rows.length - 1) }); }} fixedCount={false} errors={errors} />
      <label className="editor-field">
        <span>Default variation</span>
        <select aria-label="Default variation" value={draft.defaultVariation} onChange={(event) => { set({ defaultVariation: Number(event.target.value) }); }}>
          {draft.rows.map((row, index) => <option key={index} value={index}>{row.name !== '' ? row.name : row.value !== '' ? row.value : `Variation ${String(index + 1)}`}</option>)}
        </select>
      </label>
      <p className="page-status">Served while the flag is off, and by its default rule. New flags start off in every environment.</p>
      <ClientSideToggle checked={draft.clientSideAvailable} onChange={(clientSideAvailable) => { set({ clientSideAvailable }); }} />
    </>
  );
}
