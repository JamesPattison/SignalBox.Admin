import { describe, expect, it } from 'vitest';
import config from '../../vite.config';

const AppPaths = ['/', '/staff', '/c/demo', '/c/demo/people', '/invite/abc'];

describe('dev server proxy', () => {
  it('proxyPrefixes_shouldNotCatchTheAppsOwnPages', () => {
    // Arrange
    const prefixes = Object.keys(config.server?.proxy ?? {});

    // Act
    const caught = AppPaths.filter((path) => prefixes.some((prefix) => path.startsWith(prefix)));

    // Assert
    expect(prefixes).not.toHaveLength(0);
    expect(caught).toEqual([]);
  });
});
