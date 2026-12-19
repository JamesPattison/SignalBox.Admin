import type { ReactNode } from 'react';
import type { components } from '../api/schema';
import { variationLabel } from '../flags/editor/variationLabel';

/** Colours for variations by index, then grey for the default served. */
const Colours = ['#1d6fb8', '#e08a00', '#2e8b57', '#8a4fbf', '#c0392b', '#16a2b8'];
const DefaultColour = '#9aa5b1';

function colourOf(variation: number | null | undefined): string {
  return variation === null || variation === undefined ? DefaultColour : (Colours[variation % Colours.length] ?? DefaultColour);
}

function countOf(day: components['schemas']['UsageDayResponse']): number {
  return day.variations.reduce((sum, entry) => sum + entry.count, 0);
}

interface UsageChartProps {
  /** The last 7 days, oldest first. */
  days: components['schemas']['UsageDayResponse'][];
  /** The flag's variations, for the legend. */
  variations: components['schemas']['VariationDto'][];
}

/** A stacked bar per day (one colour per variation, scaled to the busiest day) with a legend. */
export function UsageChart({ days, variations }: UsageChartProps): ReactNode {
  const busiest = Math.max(1, ...days.map(countOf));
  const defaultServed = days.some((day) => day.variations.some((entry) => entry.variation === null || entry.variation === undefined));
  return (
    <div className="usage-chart">
      <ul className="usage-bars" aria-label="Reads per day">
        {days.map((day) => {
          const total = countOf(day);
          return (
            <li key={day.date} aria-label={`${day.date}: ${total === 0 ? 'no reads' : `${String(total)} reads`}`} title={`${day.date}: ${String(total)}`}>
              <span className="usage-bar" style={{ height: `${String((total / busiest) * 100)}%` }}>
                {day.variations.map((entry) => (
                  <span
                    key={String(entry.variation)}
                    className="usage-bar-part"
                    style={{ flexGrow: entry.count, background: colourOf(entry.variation) }}
                  />
                ))}
              </span>
              <span className="usage-day">{day.date.slice(5)}</span>
            </li>
          );
        })}
      </ul>
      <ul className="usage-legend" aria-label="Variations">
        {variations.map((variation, index) => (
           
          <li key={index}><span className="usage-swatch" style={{ background: colourOf(index) }} />{variationLabel(variation)}</li>
        ))}
        {defaultServed && <li><span className="usage-swatch" style={{ background: DefaultColour }} />Default served</li>}
      </ul>
    </div>
  );
}
