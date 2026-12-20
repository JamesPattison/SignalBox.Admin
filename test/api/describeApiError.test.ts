import { describe, expect, it } from 'vitest';
import type { ApiError } from '../../src/api/ApiError';
import { describeApiError } from '../../src/api/describeApiError';

/** The API URL named in the network message. */
const LocalApi = 'http://localhost:5080';

describe('describeApiError', () => {
  it.each<[string, ApiError, string]>([
    ['network', { kind: 'network' }, "Can't reach the Signalbox API at http://localhost:5080. Is it running?"],
    ['503', { kind: 'problem', status: 503, title: 'Service Unavailable' }, "The database is unavailable. Flags are still being served; changes can't be saved right now."],
    ['409', { kind: 'problem', status: 409, title: 'Conflict' }, 'Someone else changed this since you opened it. Reload to see the latest version.'],
    ['404', { kind: 'problem', status: 404, title: 'Flag not found' }, 'Flag not found'],
    ['400', { kind: 'problem', status: 400, title: 'Bad Request', errors: { key: ['Required.'] } }, 'Some values need fixing.'],
    ['428', { kind: 'problem', status: 428, title: 'Confirm the environment', environmentName: 'Production' }, 'Production needs confirmation. Try again and type its name.'],
    ['500', { kind: 'problem', status: 500, title: 'Internal Server Error' }, 'Something went wrong (500).'],
    ['missing_capability', { kind: 'problem', status: 403, title: 'Forbidden', code: 'missing_capability', capability: 'flags.write' }, "You don't have permission to change flags here."],
  ])('describeApiError_with%s_shouldReturnExactMessage', (_name, error, message) => {
    // Arrange
    const apiUrl = LocalApi;

    // Act
    const described = describeApiError(error, apiUrl);

    // Assert
    expect(described).toBe(message);
  });
});
