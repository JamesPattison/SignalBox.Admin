/** The flag kinds the API accepts, in the order offered. */
export const FlagKindNames = ['Boolean', 'String', 'Number', 'Json'] as const;

/** A flag kind. */
export type FlagKindName = (typeof FlagKindNames)[number];

/** A kind from the API, which reads kinds case-insensitively; anything unknown is treated as Json. */
export function toFlagKind(kind: string): FlagKindName {
  return FlagKindNames.find((name) => name.toLowerCase() === kind.toLowerCase()) ?? 'Json';
}
