import { describe, expect, it } from 'vitest';
import { ApiRequestError } from '../../src/api/ApiRequestError';
import { toApiError } from '../../src/api/toApiError';
import { unwrap } from '../../src/api/unwrap';

describe('toApiError', () => {
  it('toApiError_withFetchTypeError_shouldBeNetwork', () => {
    // Arrange
    const thrown = new TypeError('Failed to fetch');

    // Act
    const error = toApiError(thrown);

    // Assert
    expect(error).toEqual({ kind: 'network' });
  });

  it('toApiError_withProblemBody_shouldKeepFieldErrors', () => {
    // Arrange
    const problem = { title: 'One or more validation errors occurred.', status: 400, errors: { 'configuration.rules[0].clauses[0].values': ['Values are required.'] } };
    let thrown: unknown;
    try {
      unwrap({ error: problem, response: new Response(null, { status: 400 }) });
    } catch (caught) {
      thrown = caught;
    }

    // Act
    const error = toApiError(thrown);

    // Assert
    expect(thrown).toBeInstanceOf(ApiRequestError);
    expect(error).toEqual({ kind: 'problem', status: 400, title: problem.title, errors: problem.errors });
  });

  it('toApiError_withEmptyErrorBody_shouldUseStatus', () => {
    // Arrange
    let thrown: unknown;
    try {
      unwrap({ error: '', response: new Response(null, { status: 503 }) });
    } catch (caught) {
      thrown = caught;
    }

    // Act
    const error = toApiError(thrown);

    // Assert
    expect(error).toEqual({ kind: 'problem', status: 503, title: 'Error 503' });
  });
});
