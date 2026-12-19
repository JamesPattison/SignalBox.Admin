import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';
import './Dialog.css';

/** What a dialog shows and does. */
interface DialogProps {
  title: string;
  /** Called on Escape; the dialog's own buttons decide what else closes it. */
  onClose: () => void;
  children: ReactNode;
}

/** A modal panel named by its title. Focus moves to its first field or button when it opens. */
export function Dialog({ title, onClose, children }: DialogProps): ReactNode {
  const titleId = useId();
  const panel = useRef<HTMLDivElement>(null);
  useEffect(() => { panel.current?.querySelector<HTMLElement>('input, textarea, button')?.focus(); }, []);
  return (
    <div className="dialog-backdrop">
      <div role="dialog" aria-modal="true" aria-labelledby={titleId} className="dialog" ref={panel} onKeyDown={(event) => { if (event.key === 'Escape') { onClose(); } }}>
        <h2 id={titleId}>{title}</h2>
        {children}
      </div>
    </div>
  );
}
