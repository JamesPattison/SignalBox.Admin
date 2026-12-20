import type { ReactNode } from 'react';
import { ChipList } from '../../components/ChipInput';
import { useSegmentList } from '../../segments/useSegmentList';
import { useEnvironmentParams } from '../useEnvironmentParams';

/** The segments a "is in segment" clause names: chips, and a select of the environment's other segments to add. */
export function SegmentValues({ values, onChange }: { values: string[]; onChange: (values: string[]) => void }): ReactNode {
  const { product, env } = useEnvironmentParams();
  const segments = useSegmentList(product, env);
  const choices = (segments.data?.items ?? []).filter((segment) => !values.includes(segment.key));
  return (
    <div className="chip-input">
      <ChipList values={values} onRemove={(value) => { onChange(values.filter((item) => item !== value)); }} />
      <select
        aria-label="Add segment"
        value=""
        onChange={(event) => { if (event.target.value !== '') { onChange([...values, event.target.value]); } }}
      >
        <option value="">{segments.isError ? 'Segments unavailable' : 'Add a segment…'}</option>
        {choices.map((segment) => <option key={segment.key} value={segment.key}>{`${segment.name} (${segment.key})`}</option>)}
      </select>
    </div>
  );
}
