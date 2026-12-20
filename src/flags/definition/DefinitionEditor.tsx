import { useState } from 'react';
import type { ReactNode } from 'react';
import type { components } from '../../api/schema';
import { TextField } from '../../components/TextField';
import { fieldErrors } from '../../forms/fieldErrors';
import { problemErrors } from '../../forms/problemErrors';
import { SaveErrors } from '../editor/SaveErrors';
import { useEnvironmentParams } from '../useEnvironmentParams';
import { useUpdateFlag } from '../useUpdateFlag';
import { toFlagKind } from '../variations/flagKinds';
import { toRows, toVariations, variationPaths } from '../variations/variationRows';
import { VariationsFields } from '../variations/VariationsFields';
import { useCan } from '../../access/useCan';

/** What the definition editor needs from its page. */
interface DefinitionEditorProps {
  flag: components['schemas']['FlagResponse'];
  onSaved: () => void;
  onCancel: () => void;
  onReload: () => Promise<void>;
}

/** Name, description and variation values and names; the kind and the number of variations are fixed. */
export function DefinitionEditor({ flag, onSaved, onCancel, onReload }: DefinitionEditorProps): ReactNode {
  const { product, env } = useEnvironmentParams();
  const canCreate = useCan('flags.create');
  const [loaded] = useState(flag);
  const kind = toFlagKind(loaded.kind);
  const [initial] = useState(() => ({ name: loaded.name, description: loaded.description ?? '', rows: toRows(kind, loaded.variations) }));
  const [draft, setDraft] = useState(initial);
  const update = useUpdateFlag(product, env, loaded.key);
  const variations = toVariations(kind, draft.rows);
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  const errors = fieldErrors(problemErrors(update.error), '');
  const submit = (): void => {
    if (variations !== null) {
      update.mutate({ name: draft.name, description: draft.description, variations, expectedVersion: loaded.flagVersion }, { onSuccess: onSaved });
    }
  };
  const reload = (): void => {
    if (!dirty || window.confirm('Discard your changes and load the latest version?')) {
      void onReload();
    }
  };
  return (
    <div className="definition-editor">
      <h1>{`Edit ${loaded.name}`}</h1>
      <p className="page-status">The definition is shared by every environment of the product.</p>
      <SaveErrors error={update.error} unclaimed={errors.unclaimed(['name', 'description', ...variationPaths(draft.rows.length)])} onReload={reload} />
      <dl className="definition-facts"><dt>Key</dt><dd><code>{loaded.key}</code></dd><dt>Kind</dt><dd>{kind}</dd></dl>
      <TextField label="Name" value={draft.name} onChange={(name) => { setDraft({ ...draft, name }); }} messages={errors.at('name')} />
      <TextField label="Description" multiline value={draft.description} onChange={(description) => { setDraft({ ...draft, description }); }} messages={errors.at('description')} />
      <VariationsFields kind={kind} rows={draft.rows} onChange={(rows) => { setDraft({ ...draft, rows }); }} fixedCount errors={errors} />
      <div className="save-bar">
        <button type="button" className="primary" disabled={!canCreate || !dirty || variations === null || draft.name.trim() === '' || update.isPending} onClick={submit}>Save definition</button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
}
