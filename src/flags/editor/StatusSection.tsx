import type { ReactNode } from 'react';
import type { components } from '../../api/schema';
import { Switch } from '../../components/Switch';
import type { FieldErrors } from '../../forms/fieldErrors';
import { ClientSideToggle } from './ClientSideToggle';
import type { FlagDraft } from './draft';
import { OffVariationSelect } from './OffVariationSelect';

/** What the status section shows and does. */
interface StatusSectionProps {
  flag: components['schemas']['FlagResponse'];
  draft: FlagDraft;
  onChange: (patch: Partial<FlagDraft>) => void;
  errors: FieldErrors;
  /** True when the person may not change the flag here. */
  readOnly?: boolean;
}

/** On or off, what is served when off, and whether browsers get the flag. */
export function StatusSection({ flag, draft, onChange, errors, readOnly = false }: StatusSectionProps): ReactNode {
  return (
    <section className="editor-section editor-status">
      <Switch checked={draft.on} label={`${flag.key} is ${draft.on ? 'on' : 'off'}`} disabled={readOnly} onChange={(on) => { onChange({ on }); }} />
      <OffVariationSelect variations={flag.variations} value={draft.offVariation} onChange={(offVariation) => { onChange({ offVariation }); }} messages={[...errors.at('on'), ...errors.at('offVariation')]} />
      <ClientSideToggle checked={draft.clientSideAvailable} onChange={(clientSideAvailable) => { onChange({ clientSideAvailable }); }} />
    </section>
  );
}
