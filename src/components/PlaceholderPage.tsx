import type { ReactNode } from 'react';

/** Stands in for a section until its screen is built. */
export function PlaceholderPage({ title }: { title: string }): ReactNode {
  return (
    <section>
      <h1>{title}</h1>
      <p>This section is not built yet.</p>
    </section>
  );
}
