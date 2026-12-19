import { useId } from 'react';
import type { ReactNode } from 'react';
import { FieldMessages } from './FieldMessages';

/** What a text field shows and does. */
interface TextFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Messages shown under the field and read as its description. */
  messages?: string[];
  multiline?: boolean;
  readOnly?: boolean;
  placeholder?: string;
  /** Hides the label visually; it is still the field's accessible name. */
  hideLabel?: boolean;
}

/** A labelled text box whose messages are its accessible description. */
export function TextField({ label, value, onChange, messages = [], multiline = false, readOnly = false, placeholder, hideLabel = false }: TextFieldProps): ReactNode {
  const inputId = useId();
  const messageId = useId();
  const shared = {
    id: inputId,
    value,
    readOnly,
    placeholder,
    'aria-invalid': messages.length > 0 ? true : undefined,
    'aria-describedby': messages.length > 0 ? messageId : undefined,
  };
  return (
    <div className="text-field">
      <label htmlFor={inputId} className={hideLabel ? 'visually-hidden' : undefined}>{label}</label>
      {multiline
        ? <textarea {...shared} rows={3} onChange={(event) => { onChange(event.target.value); }} />
        : <input type="text" {...shared} onChange={(event) => { onChange(event.target.value); }} />}
      <FieldMessages id={messageId} messages={messages} />
    </div>
  );
}
