import type { ReactNode } from 'react';
import type { components } from '../../api/schema';
import { variationLabel } from './variationLabel';

/** What a variation select shows and does. */
interface VariationSelectProps {
  /** The accessible name. */
  label: string;
  /** The flag's variations. */
  variations: components['schemas']['VariationDto'][];
  /** The chosen index. */
  value: number;
  /** Called with the chosen index. */
  onChange: (index: number) => void;
}

/** A select of a flag's variations by name, valued by index. */
export function VariationSelect({ label, variations, value, onChange }: VariationSelectProps): ReactNode {
  return (
    <select aria-label={label} value={value} onChange={(event) => { onChange(Number(event.target.value)); }}>
      {variations.map((variation, index) => (
        // Variations are positional: the index is the identity the API uses.
         
        <option key={index} value={index}>{variationLabel(variation)}</option>
      ))}
    </select>
  );
}
