import { useState } from 'react';
import type { ReactNode } from 'react';
import { ApiErrorBanner } from '../components/ApiErrorBanner';
import { Dialog } from '../components/Dialog';
import { TextField } from '../components/TextField';
import { fieldErrors } from '../forms/fieldErrors';
import { problemErrors } from '../forms/problemErrors';
import { NewKeyReveal } from './NewKeyReveal';
import { parseOrigins } from './parseOrigins';
import { useCreateClientKey } from './useCreateClientKey';

/** A form for a new client key, then its one-time reveal. Origins are checked before the API is called. */
export function CreateClientKeyDialog({ project, env, onClose }: { project: string; env: string; onClose: () => void }): ReactNode {
  const [name, setName] = useState('');
  const [originsText, setOriginsText] = useState('');
  const [revealed, setRevealed] = useState<string | null>(null);
  const creator = useCreateClientKey(project, env);
  const parsed = parseOrigins(originsText);
  const errors = fieldErrors(problemErrors(creator.error), '');
  const originMessages = [...('error' in parsed && originsText.trim() !== '' ? [parsed.error] : []), ...errors.at('allowedOrigins')];
  if (revealed !== null) {
    return <NewKeyReveal clientKey={revealed} onClose={onClose} />;
  }

  const submit = async (): Promise<void> => {
    if ('origins' in parsed) {
      setRevealed(await creator.create({ name, allowedOrigins: parsed.origins }));
    }
  };
  return (
    <Dialog title="New client key" onClose={onClose}>
      <ApiErrorBanner error={creator.error}>
        {errors.unclaimed(['name', 'allowedOrigins']).map((message) => <p key={message}>{message}</p>)}
      </ApiErrorBanner>
      <TextField label="Name" value={name} placeholder="such as Samples" onChange={setName} messages={errors.at('name')} />
      <TextField label="Allowed origins" multiline value={originsText} placeholder="http://localhost:5174" onChange={setOriginsText} messages={originMessages} />
      <p className="page-status">One per line: the browser origins allowed to use the key, such as http://localhost:5174.</p>
      <div className="dialog-actions">
        <button type="button" className="primary" disabled={name.trim() === '' || 'error' in parsed || creator.pending} onClick={() => { void submit(); }}>Create key</button>
        <button type="button" onClick={onClose}>Cancel</button>
      </div>
    </Dialog>
  );
}
