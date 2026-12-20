import { useState } from 'react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { ApiErrorBanner } from '../components/ApiErrorBanner';
import { Dialog } from '../components/Dialog';
import { TextField } from '../components/TextField';
import { fieldErrors } from '../forms/fieldErrors';
import { problemErrors } from '../forms/problemErrors';
import { useCreateSegment } from './useCreateSegment';
import { useCompanyKey } from '../company/useCompanyKey';

/** A modal form for a new, empty segment; on success it opens the segment's page to add keys and rules. */
export function CreateSegmentDialog({ product, env, onClose }: { product: string; env: string; onClose: () => void }): ReactNode {
  const company = useCompanyKey();
  const [key, setKey] = useState('');
  const [name, setName] = useState('');
  const create = useCreateSegment(product, env);
  const navigate = useNavigate();
  const errors = fieldErrors(problemErrors(create.error), '');
  const unclaimed = errors.unclaimed(['key', 'name']);
  const submit = (): void => {
    create.mutate(
      { key: key.trim(), name, definition: { included: [], excluded: [], rules: [] } },
      { onSuccess: (segment) => { void navigate(`/c/${company}/p/${product}/e/${env}/segments/${segment.key}`); } },
    );
  };
  return (
    <Dialog title="New segment" onClose={onClose}>
      <ApiErrorBanner error={create.error}>
        {unclaimed.length > 0 && <ul>{unclaimed.map((message) => <li key={message}>{message}</li>)}</ul>}
      </ApiErrorBanner>
      <TextField label="Key" value={key} placeholder="such as beta-testers" onChange={setKey} messages={errors.at('key')} />
      <TextField label="Name" value={name} onChange={setName} messages={errors.at('name')} />
      <div className="dialog-actions">
        <button type="button" className="primary" disabled={key.trim() === '' || name.trim() === '' || create.isPending} onClick={submit}>Create segment</button>
        <button type="button" onClick={onClose}>Cancel</button>
      </div>
    </Dialog>
  );
}
