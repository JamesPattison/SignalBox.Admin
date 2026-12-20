import { useState } from 'react';
import type { ReactNode } from 'react';
import { ApiErrorBanner } from '../components/ApiErrorBanner';
import { Dialog } from '../components/Dialog';
import { TextField } from '../components/TextField';
import { fieldErrors } from '../forms/fieldErrors';
import { problemErrors } from '../forms/problemErrors';
import { KeyKindPicker } from './KeyKindPicker';
import type { KeyKind } from './KeyKindPicker';
import { NewKeyReveal } from './NewKeyReveal';
import { parseOrigins } from './parseOrigins';
import { useCreateClientKey } from './useCreateClientKey';

/**
 * A form for a new key, then its one-time reveal. A browser key needs origins, checked before the API is called; a
 * server key has none and comes with a warning to keep it out of browsers.
 */
export function CreateClientKeyDialog({ product, env, onClose }: { product: string; env: string; onClose: () => void }): ReactNode {
  const [name, setName] = useState('');
  const [kind, setKind] = useState<KeyKind>('client');
  const [originsText, setOriginsText] = useState('');
  const [revealed, setRevealed] = useState<string | null>(null);
  const creator = useCreateClientKey(product, env);
  const parsed = kind === 'server' ? { origins: [] } : parseOrigins(originsText);
  const errors = fieldErrors(problemErrors(creator.error), '');
  const originMessages = [...('error' in parsed && originsText.trim() !== '' ? [parsed.error] : []), ...errors.at('allowedOrigins')];
  if (revealed !== null) {
    return <NewKeyReveal clientKey={revealed} kind={kind} onClose={onClose} />;
  }

  const submit = async (): Promise<void> => {
    if ('origins' in parsed) {
      setRevealed(await creator.create({ name, kind, allowedOrigins: parsed.origins }));
    }
  };
  return (
    <Dialog title="New key" onClose={onClose}>
      <ApiErrorBanner error={creator.error}>
        {errors.unclaimed(['name', 'kind', 'allowedOrigins']).map((message) => <p key={message}>{message}</p>)}
      </ApiErrorBanner>
      <TextField label="Name" value={name} placeholder="such as Samples" onChange={setName} messages={errors.at('name')} />
      <KeyKindPicker value={kind} onChange={setKind} />
      {kind === 'client'
        ? (
          <>
            <TextField label="Allowed origins" multiline value={originsText} placeholder="http://localhost:5174" onChange={setOriginsText} messages={originMessages} />
            <p className="page-status">One per line: the browser origins allowed to use the key, such as http://localhost:5174.</p>
          </>
        )
        : <p className="key-warning">A server key downloads every flag and rule. Keep it secret: never put it in a browser app.</p>}
      <div className="dialog-actions">
        <button type="button" className="primary" disabled={name.trim() === '' || 'error' in parsed || creator.pending} onClick={() => { void submit(); }}>Create key</button>
        <button type="button" onClick={onClose}>Cancel</button>
      </div>
    </Dialog>
  );
}
