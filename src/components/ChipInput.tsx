import { useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import './ChipInput.css';

/** What a chip input shows and does. */
interface ChipInputProps {
  /** The accessible name of the text box. */
  label: string;
  /** The values so far. */
  values: string[];
  /** Called with the new values. */
  onChange: (values: string[]) => void;
  /** Whether the values are invalid, and the id of the message saying why. */
  invalidMessageId?: string | undefined;
  /** Placeholder text for the box. */
  placeholder?: string;
}

/**
 * A list of values typed one at a time: Enter, or leaving the box, adds what was typed. Each value is a chip with a
 * remove button. Blank and repeated values are ignored.
 */
export function ChipInput({ label, values, onChange, invalidMessageId, placeholder }: ChipInputProps): ReactNode {
  const [text, setText] = useState('');
  const commit = (): void => {
    const value = text.trim();
    setText('');
    if (value !== '' && !values.includes(value)) {
      onChange([...values, value]);
    }
  };
  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>): void => {
    if (event.key === 'Enter') {
      event.preventDefault();
      commit();
    }
  };

  return (
    <div className="chip-input">
      <ChipList values={values} onRemove={(value) => { onChange(values.filter((item) => item !== value)); }} />
      <input
        type="text"
        aria-label={label}
        aria-invalid={invalidMessageId === undefined ? undefined : true}
        aria-describedby={invalidMessageId}
        placeholder={placeholder}
        value={text}
        onChange={(event) => { setText(event.target.value); }}
        onKeyDown={onKeyDown}
        onBlur={commit}
      />
    </div>
  );
}

/** The chips, each with a button to remove it. */
export function ChipList({ values, onRemove }: { values: string[]; onRemove: (value: string) => void }): ReactNode {
  return (
    <ul className="chips">
      {values.map((value) => (
        <li key={value} className="chip">
          <span>{value}</span>
          <button type="button" aria-label={`Remove ${value}`} onClick={() => { onRemove(value); }}>×</button>
        </li>
      ))}
    </ul>
  );
}
