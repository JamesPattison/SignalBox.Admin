import { useState } from 'react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { ApiErrorBanner } from '../../components/ApiErrorBanner';
import { Dialog } from '../../components/Dialog';
import { fieldErrors } from '../../forms/fieldErrors';
import { problemErrors } from '../../forms/problemErrors';
import { useCreateFlag } from '../useCreateFlag';
import { variationPaths } from '../variations/variationRows';
import { CreateFlagFields } from './CreateFlagFields';
import { newCreateDraft, toCreateRequest } from './createDraft';
import { useCompanyKey } from '../../company/useCompanyKey';

/** Paths the create form shows beside a field, besides the variations'. */
const CreatePaths = ['key', 'name', 'description', 'kind', 'defaultVariation', 'clientSideAvailable'];

/** A modal form for a new flag. On success it opens the new flag's page; Escape or Cancel closes it. */
export function CreateFlagDialog({ product, env, onClose }: { product: string; env: string; onClose: () => void }): ReactNode {
  const company = useCompanyKey();
  const [draft, setDraft] = useState(newCreateDraft);
  const create = useCreateFlag(product, env);
  const navigate = useNavigate();
  const request = toCreateRequest(draft);
  const errors = fieldErrors(problemErrors(create.error), '');
  const unclaimed = errors.unclaimed([...CreatePaths, ...variationPaths(draft.rows.length)]);
  const submit = (): void => {
    if (request !== null) {
      create.mutate(request, { onSuccess: (flag) => { void navigate(`/c/${company}/p/${product}/e/${env}/flags/${flag.key}`); } });
    }
  };
  return (
    <Dialog title="New flag" onClose={onClose}>
      <ApiErrorBanner error={create.error}>
        {unclaimed.length > 0 && <ul>{unclaimed.map((message) => <li key={message}>{message}</li>)}</ul>}
      </ApiErrorBanner>
      <CreateFlagFields draft={draft} onChange={setDraft} errors={errors} />
      <div className="dialog-actions">
        <button type="button" className="primary" disabled={request === null || create.isPending} onClick={submit}>Create flag</button>
        <button type="button" onClick={onClose}>Cancel</button>
      </div>
    </Dialog>
  );
}
