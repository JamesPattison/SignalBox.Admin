import type { ReactNode } from 'react';
import type { components } from '../../api/schema';
import { FieldMessages } from '../../components/FieldMessages';
import type { FieldErrors } from '../../forms/fieldErrors';
import { prerequisitePaths } from './editorPaths';
import { PrerequisiteRow } from './PrerequisiteRow';

type Prerequisite = components['schemas']['PrerequisiteDto'];

/** What the prerequisites editor shows and does. */
interface PrerequisitesEditorProps {
  /** The flag being edited, which can't be its own prerequisite. */
  flagKey: string;
  prerequisites: Prerequisite[];
  onChange: (prerequisites: Prerequisite[]) => void;
  errors: FieldErrors;
}

/** Other flags that must serve a given variation before this flag's rules are evaluated. */
export function PrerequisitesEditor({ flagKey, prerequisites, onChange, errors }: PrerequisitesEditorProps): ReactNode {
  return (
    <section className="editor-section">
      <h2>Prerequisites</h2>
      {prerequisites.length === 0 && <p className="page-status">No prerequisites.</p>}
      {prerequisites.map((prerequisite, index) => (
        <PrerequisiteRow
           
          key={index}
          legend={`Prerequisite ${String(index + 1)}`}
          ownKey={flagKey}
          value={prerequisite}
          onChange={(next) => { onChange(prerequisites.map((item, at) => (at === index ? next : item))); }}
          onRemove={() => { onChange(prerequisites.filter((_, at) => at !== index)); }}
          messages={prerequisitePaths(index).flatMap((path) => errors.at(path))}
        />
      ))}
      <FieldMessages messages={errors.at('prerequisites')} />
      <button type="button" onClick={() => { onChange([...prerequisites, { flagKey: '', variation: 0 }]); }}>Add prerequisite</button>
    </section>
  );
}
