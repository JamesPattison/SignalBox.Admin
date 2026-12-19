import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { UsageBadge } from '../../src/usage/UsageBadge';

describe('UsageBadge', () => {
  it.each([
    ['unused', 'Unused 7+ days'],
    ['oneValue', 'Serving one value'],
  ])('UsageBadge_%s_shouldRead_%s', (status, text) => {
    // Act
    render(<UsageBadge status={status} />);

    // Assert
    expect(screen.getByText(text)).toBeInTheDocument();
  });

  it.each(['active', 'new'])('UsageBadge_%s_shouldRenderNothing', (status) => {
    // Act
    const { container } = render(<UsageBadge status={status} />);

    // Assert
    expect(container).toBeEmptyDOMElement();
  });
});
