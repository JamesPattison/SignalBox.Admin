import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderApp } from '../renderApp';

describe('UsageCard', () => {
  it('UsageCard_onFlagPage_shouldRenderSevenBarsWithVariationNamesInLegend', async () => {
    // Arrange
    renderApp('/c/demo/p/demo/e/dev/flags/new-checkout');

    // Act
    const card = await screen.findByRole('region', { name: 'Usage' });
    const chart = await within(card).findByRole('list', { name: 'Reads per day' });

    // Assert
    expect(within(chart).getAllByRole('listitem')).toHaveLength(7);
    const legend = within(card).getByRole('list', { name: 'Variations' });
    expect(within(legend).getByText('on')).toBeInTheDocument();
    expect(within(legend).getByText('off')).toBeInTheDocument();
    expect(within(legend).getByText('Default served')).toBeInTheDocument();
    expect(within(card).getByText('In use: read in the last 7 days.')).toBeInTheDocument();
  });

  it('UsageCard_oneValueFlag_shouldExplainItCanBeRemoved', async () => {
    // Arrange
    renderApp('/c/demo/p/demo/e/dev/flags/banner-text');

    // Act
    const card = await screen.findByRole('region', { name: 'Usage' });

    // Assert
    expect(await within(card).findByText(/Every read for 7 days served default\./)).toBeInTheDocument();
    expect(within(card).getByText('Serving one value')).toBeInTheDocument();
  });

  it('UsageCard_dayBar_shouldNameTheDayAndCount', async () => {
    // Arrange
    renderApp('/c/demo/p/demo/e/dev/flags/new-checkout');

    // Act
    const chart = await screen.findByRole('list', { name: 'Reads per day' });

    // Assert
    expect(within(chart).getByRole('listitem', { name: '2026-12-18: 125 reads' })).toBeInTheDocument();
    expect(within(chart).getByRole('listitem', { name: '2026-12-13: no reads' })).toBeInTheDocument();
  });
});
