import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { ApiErrorBanner } from '../../components/ApiErrorBanner';
import { problemErrors } from '../../forms/problemErrors';
import { fieldErrors } from '../../forms/fieldErrors';
import { useCreateFlag } from '../useCreateFlag';
import { variationPaths } from '../variations/variationRows';
import { CreateFlagFields } from './CreateFlagFields';
import { newCreateDraft, toCreateRequest } from './createDraft';
import './CreateFlagDialog.css';

/** Paths the create form shows beside a field, besides the variations'. */
const CreatePaths = ['key', 'name', 'description', 'kind', 'defaultVariation', 'clientSideAvailable'];

/** A modal form for a new flag. On success it opens the new flag's page; Escape or Cancel closes it. */
export function CreateFlagDialog({ project, env, onClose }: { project: string; env: string; onClose: () => void }): ReactNode {
  const [draft, setDraft] = useState(newCreateDraft);
  const create = useCreateFlag(project, env);
  const navigate = useNavigate();
  const first = useRef<HTMLDivElement>(null);
  const request = toCreateRequest(draft);
  const errors = fieldErrors(problemErrors(create.error), '');
  const unclaimed = errors.unclaimed([...CreatePaths, ...variationPaths(draft.rows.length)]);
  useEffect(() => { first.current?.querySelector('input')?.focus(); }, []);
  const submit = (): void => {
    if (request !== null) {
      create.mutate(request, { onSuccess: (flag) => { void navigate(`/${project}/${env}/flags/${flag.key}`); } });
    }
  };
  return (
    <div className="dialog-backdrop">
      <div role="dialog" aria-modal="true" aria-labelledby="create-flag-title" className="dialog" ref={first} onKeyDown={(event) => { if (event.key === 'Escape') { onClose(); } }}>
        <h2 id="create-flag-title">New flag</h2>
        <ApiErrorBanner error={create.error}>
          {unclaimed.length > 0 && <ul>{unclaimed.map((message) => <li key={message}>{message}</li>)}</ul>}
        </ApiErrorBanner>
        <CreateFlagFields draft={draft} onChange={setDraft} errors={errors} />
        <div className="dialog-actions">
          <button type="button" className="primary" disabled={request === null || create.isPending} onClick={submit}>Create flag</button>
          <button type="button" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
