import { useId } from 'react';
import type { ReactNode } from 'react';

/** What a key is for: a browser app (with allowed origins) or a server SDK (secret, no origins). */
export type KeyKind = 'client' | 'server';

/** The two kinds as radio buttons. */
export function KeyKindPicker({ value, onChange }: { value: KeyKind; onChange: (kind: KeyKind) => void }): ReactNode {
  const name = useId();
  return (
    <fieldset className="key-kind">
      <legend>Kind</legend>
      <label>
        <input type="radio" name={name} checked={value === 'client'} onChange={() => { onChange('client'); }} />
        Browser (client) key
      </label>
      <label>
        <input type="radio" name={name} checked={value === 'server'} onChange={() => { onChange('server'); }} />
        Server SDK key
      </label>
    </fieldset>
  );
}
