import type { components } from '../../api/schema';
import type { InValueType } from '../clauses/opKinds';

type Schemas = components['schemas'];

/** What a rule or the default rule serves, holding both modes so switching back keeps what was typed. */
export interface ServeDraft {
  /** Which mode is chosen. */
  mode: 'variation' | 'rollout';
  /** The variation served in variation mode. */
  variation: number;
  /** One typed percentage per variation, in rollout mode. */
  percents: string[];
  /** Kept from the saved rollout; the editor doesn't change them. */
  bucketBy?: string | null;
  seed?: string | null;
}

/** A clause as the editor holds it: values as typed. */
export interface ClauseDraft {
  attribute: string;
  op: string;
  raw: string[];
  /** For `in`, the type the values are sent as. */
  valueType: InValueType;
  negate: boolean;
}

/** A rule as the editor holds it. */
export interface RuleDraft {
  id: string;
  clauses: ClauseDraft[];
  serve: ServeDraft;
}

/** Everything the flag page edits for one environment. */
export interface FlagDraft {
  on: boolean;
  offVariation: number;
  clientSideAvailable: boolean;
  prerequisites: Schemas['PrerequisiteDto'][];
  /** Context keys targeted, one list per variation. */
  targetKeys: string[][];
  rules: RuleDraft[];
  fallthrough: ServeDraft;
}
