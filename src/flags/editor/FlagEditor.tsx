import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import type { components } from '../../api/schema';
import { fieldErrors } from '../../forms/fieldErrors';
import { problemErrors } from '../../forms/problemErrors';
import { useEnvironmentParams } from '../useEnvironmentParams';
import { useSaveFlagConfig } from '../useSaveFlagConfig';
import type { FlagDraft } from './draft';
import { claimedPaths, servePaths } from './editorPaths';
import { PrerequisitesEditor } from './PrerequisitesEditor';
import { RulesEditor } from './RulesEditor';
import { SaveBar } from './SaveBar';
import { SaveErrors } from './SaveErrors';
import { ServeEditor } from './ServeEditor';
import { StatusSection } from './StatusSection';
import { TargetsEditor } from './TargetsEditor';
import { toConfiguration } from './toConfiguration';
import { toDraft } from './toDraft';

/** What the editor needs from its page. */
interface FlagEditorProps {
  flag: components['schemas']['FlagResponse'];
  justSaved: boolean;
  onSaved: () => void;
  onReload: () => Promise<void>;
}

/** The flag's configuration in the environment as a draft, saved with the version it was loaded at. */
export function FlagEditor({ flag, justSaved, onSaved, onReload }: FlagEditorProps): ReactNode {
  const { company, product, env } = useEnvironmentParams();
  const [loaded] = useState(flag);
  const [initial] = useState(() => toDraft(loaded));
  const [draft, setDraft] = useState(initial);
  const save = useSaveFlagConfig(product, env, loaded.key);
  const configuration = toConfiguration(draft, loaded.configuration);
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  const errors = fieldErrors(problemErrors(save.error), 'configuration');
  const change = (patch: Partial<FlagDraft>): void => { setDraft({ ...draft, ...patch }); };
  const submit = (): void => {
    if (configuration !== null) {
      save.mutate({ configuration, clientSideAvailable: draft.clientSideAvailable, expectedVersion: loaded.version }, { onSuccess: onSaved });
    }
  };
  const reload = (): void => {
    if (!dirty || window.confirm('Discard your changes and load the latest version?')) {
      void onReload();
    }
  };
  return (
    <div className="flag-editor">
      <div className="flag-heading">
        <h1>{loaded.name} <code className="flag-key">{loaded.key}</code></h1>
        <Link to={`/c/${company}/p/${product}/e/${env}/flags/${loaded.key}/definition`}>Edit definition</Link>
      </div>
      {(loaded.description ?? '') !== '' && <p className="page-status">{loaded.description}</p>}
      <SaveErrors error={save.error} unclaimed={errors.unclaimed(claimedPaths(draft))} onReload={reload} />
      <StatusSection flag={loaded} draft={draft} onChange={change} errors={errors} />
      <PrerequisitesEditor flagKey={loaded.key} prerequisites={draft.prerequisites} onChange={(prerequisites) => { change({ prerequisites }); }} errors={errors} />
      <TargetsEditor variations={loaded.variations} targetKeys={draft.targetKeys} onChange={(targetKeys) => { change({ targetKeys }); }} messages={errors.at('targets')} />
      <RulesEditor rules={draft.rules} variations={loaded.variations} onChange={(rules) => { change({ rules }); }} errors={errors} />
      <section className="editor-section">
        <ServeEditor legend="Default rule" variations={loaded.variations} value={draft.fallthrough} onChange={(fallthrough) => { change({ fallthrough }); }} messages={servePaths('fallthrough').flatMap((path) => errors.at(path))} />
      </section>
      <SaveBar dirty={dirty} valid={configuration !== null} saving={save.isPending} justSaved={justSaved} onSave={submit} onDiscard={() => { setDraft(initial); save.reset(); }} />
    </div>
  );
}
