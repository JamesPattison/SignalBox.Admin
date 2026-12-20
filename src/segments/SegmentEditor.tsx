import { useState } from 'react';
import type { ReactNode } from 'react';
import type { components } from '../api/schema';
import { FieldMessages } from '../components/FieldMessages';
import { TextField } from '../components/TextField';
import { SaveBar } from '../flags/editor/SaveBar';
import { SaveErrors } from '../flags/editor/SaveErrors';
import { useEnvironmentParams } from '../flags/useEnvironmentParams';
import { fieldErrors } from '../forms/fieldErrors';
import { problemErrors } from '../forms/problemErrors';
import { KeyListField } from './KeyListField';
import { segmentClaimedPaths, toDefinition, toSegmentDraft } from './segmentDraft';
import type { SegmentDraft } from './segmentDraft';
import { SegmentRulesEditor } from './SegmentRulesEditor';
import { useSaveSegment } from './useSaveSegment';
import { useCan } from '../access/useCan';

/** What the segment editor needs from its page. */
interface SegmentEditorProps {
  segment: components['schemas']['SegmentResponse'];
  justSaved: boolean;
  onSaved: () => void;
  onReload: () => Promise<void>;
}

/** A segment's name, included and excluded keys and rules, saved with the version it was loaded at. */
export function SegmentEditor({ segment, justSaved, onSaved, onReload }: SegmentEditorProps): ReactNode {
  const { product, env } = useEnvironmentParams();
  const [loaded] = useState(segment);
  const [initial] = useState(() => toSegmentDraft(loaded));
  const [draft, setDraft] = useState(initial);
  const save = useSaveSegment(product, env, loaded.key);
  const canWrite = useCan('flags.write');
  const definition = toDefinition(draft);
  const dirty = JSON.stringify(draft) !== JSON.stringify(initial);
  const errors = fieldErrors(problemErrors(save.error), '');
  const change = (patch: Partial<SegmentDraft>): void => { setDraft({ ...draft, ...patch }); };
  const submit = (): void => {
    if (definition !== null) {
      save.mutate({ name: draft.name, definition, expectedVersion: loaded.version }, { onSuccess: onSaved });
    }
  };
  const reload = (): void => {
    if (!dirty || window.confirm('Discard your changes and load the latest version?')) {
      void onReload();
    }
  };
  return (
    <div className="segment-editor">
      <h1>{loaded.name} <code className="flag-key">{loaded.key}</code></h1>
      <SaveErrors error={save.error} unclaimed={errors.unclaimed(segmentClaimedPaths(draft))} onReload={reload} />
      <TextField label="Name" value={draft.name} onChange={(name) => { change({ name }); }} messages={errors.at('name')} />
      <FieldMessages messages={errors.at('definition')} />
      <KeyListField legend="Included" hint="Always in the segment." keys={draft.included} onChange={(included) => { change({ included }); }} messages={errors.at('definition.included')} />
      <KeyListField legend="Excluded" hint="Never in the segment, even if a rule matches." keys={draft.excluded} onChange={(excluded) => { change({ excluded }); }} messages={errors.at('definition.excluded')} />
      <SegmentRulesEditor rules={draft.rules} onChange={(rules) => { change({ rules }); }} errors={errors} />
      <SaveBar dirty={dirty} valid={definition !== null && draft.name.trim() !== ''} saving={save.isPending} justSaved={justSaved} onSave={submit} onDiscard={() => { setDraft(initial); save.reset(); }}
        {...(canWrite ? {} : { readOnlyMessage: "You can view this segment but not change it here." })} />
    </div>
  );
}
