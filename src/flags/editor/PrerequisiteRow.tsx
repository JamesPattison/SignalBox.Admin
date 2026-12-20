import { useId } from 'react';
import type { ReactNode } from 'react';
import type { components } from '../../api/schema';
import { FieldMessages } from '../../components/FieldMessages';
import { useDebouncedValue } from '../../components/useDebouncedValue';
import { useEnvironmentParams } from '../useEnvironmentParams';
import { useFlag } from '../useFlag';
import { useFlagList } from '../useFlagList';
import { VariationSelect } from './VariationSelect';

/** What one prerequisite row shows and does. */
interface PrerequisiteRowProps {
  legend: string;
  ownKey: string;
  value: components['schemas']['PrerequisiteDto'];
  onChange: (value: components['schemas']['PrerequisiteDto']) => void;
  onRemove: () => void;
  messages: string[];
}

/** A flag key, suggested from the environment's flags as it is typed, and the variation that flag must serve. */
export function PrerequisiteRow({ legend, ownKey, value, onChange, onRemove, messages }: PrerequisiteRowProps): ReactNode {
  const { product, env } = useEnvironmentParams();
  const listId = useId();
  const key = useDebouncedValue(value.flagKey.trim(), 300);
  const suggestions = useFlagList(product, env, key, 1);
  const flag = useFlag(product, env, key);
  const notFound = key !== '' && flag.isError;
  return (
    <fieldset className="prerequisite">
      <legend className="visually-hidden">{legend}</legend>
      <input type="text" role="combobox" aria-label="Flag" list={listId} placeholder="Flag key" value={value.flagKey} onChange={(event) => { onChange({ ...value, flagKey: event.target.value }); }} />
      <datalist id={listId}>
        {(suggestions.data?.items ?? []).filter((item) => item.key !== ownKey).map((item) => <option key={item.key} value={item.key}>{item.name}</option>)}
      </datalist>
      <VariationSelect label="Variation" variations={flag.data?.variations ?? []} value={value.variation} onChange={(variation) => { onChange({ ...value, variation }); }} />
      <button type="button" onClick={onRemove}>Remove prerequisite</button>
      <FieldMessages messages={[...(notFound ? ['No flag with this key in this environment.'] : []), ...messages]} />
    </fieldset>
  );
}
