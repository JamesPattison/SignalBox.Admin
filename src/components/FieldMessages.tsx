import type { ReactNode } from 'react';

/** Error messages under a field; renders nothing when there are none. */
export function FieldMessages({ messages, id }: { messages: string[]; id?: string }): ReactNode {
  if (messages.length === 0) {
    return null;
  }

  return (
    <ul className="field-messages" id={id}>
      {messages.map((message) => <li key={message}>{message}</li>)}
    </ul>
  );
}
