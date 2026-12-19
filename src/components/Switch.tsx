import type { ReactNode } from 'react';
import './Switch.css';

/** What a switch shows and does. */
interface SwitchProps {
  /** Whether it is on. */
  checked: boolean;
  /** The accessible name, which should say the current state. */
  label: string;
  /** Called with the new state. */
  onChange: (checked: boolean) => void;
  /** Whether it is unavailable, for example while saving. */
  disabled?: boolean;
}

/** An on/off switch: a button with `role="switch"` and a visible On/Off text, so colour is not the only signal. */
export function Switch({ checked, label, onChange, disabled = false }: SwitchProps): ReactNode {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className={`switch ${checked ? 'switch-on' : 'switch-off'}`}
      disabled={disabled}
      onClick={() => { onChange(!checked); }}
    >
      <span className="switch-track" aria-hidden="true"><span className="switch-thumb" /></span>
      <span className="switch-text">{checked ? 'On' : 'Off'}</span>
    </button>
  );
}
