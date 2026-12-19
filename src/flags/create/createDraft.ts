import type { components } from '../../api/schema';
import type { FlagKindName } from '../variations/flagKinds';
import type { VariationRow } from '../variations/variationRows';
import { defaultRows, toVariations } from '../variations/variationRows';

/** The create form as typed. */
export interface CreateDraft {
  key: string;
  name: string;
  description: string;
  kind: FlagKindName;
  rows: VariationRow[];
  /** Served while off and by the default rule; for Boolean, `off`. */
  defaultVariation: number;
  clientSideAvailable: boolean;
}

/** A fresh form: a Boolean flag serving `false` by default, kept from browsers. */
export function newCreateDraft(): CreateDraft {
  return { key: '', name: '', description: '', kind: 'Boolean', rows: defaultRows('Boolean'), defaultVariation: 1, clientSideAvailable: false };
}

/** The form after a kind change: the kind's starting rows, and the default variation reset. */
export function withKind(draft: CreateDraft, kind: FlagKindName): CreateDraft {
  return { ...draft, kind, rows: defaultRows(kind), defaultVariation: kind === 'Boolean' ? 1 : 0 };
}

/** The request to send, or null until key, name and every variation value are filled in correctly. */
export function toCreateRequest(draft: CreateDraft): components['schemas']['CreateFlagRequest'] | null {
  const variations = toVariations(draft.kind, draft.rows);
  if (variations === null || draft.key.trim() === '' || draft.name.trim() === '') {
    return null;
  }

  return {
    key: draft.key.trim(), name: draft.name, description: draft.description, kind: draft.kind,
    variations, defaultVariation: Math.min(draft.defaultVariation, variations.length - 1), clientSideAvailable: draft.clientSideAvailable,
  };
}
