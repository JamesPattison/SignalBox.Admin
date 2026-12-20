import { CapabilityDescriptions } from '../access/capabilities';
import type { Capability } from '../access/capabilities';
import type { ApiError } from './ApiError';

function describeCapability(capability: string | undefined): string {
  return capability !== undefined && capability in CapabilityDescriptions ? CapabilityDescriptions[capability as Capability] : 'do that here';
}

/** The message shown for an API error. */
export function describeApiError(error: ApiError, apiUrl: string): string {
  if (error.kind === 'network') {
    return apiUrl === '' ? "Can't reach the Signalbox API. Is it running?" : `Can't reach the Signalbox API at ${apiUrl}. Is it running?`;
  }

  if (error.code === 'missing_capability') {
    return `You don't have permission to ${describeCapability(error.capability)}.`;
  }

  switch (error.status) {
    case 503: return "The database is unavailable. Flags are still being served; changes can't be saved right now.";
    case 409: return 'Someone else changed this since you opened it. Reload to see the latest version.';
    case 404: return error.title;
    case 400: return 'Some values need fixing.';
    case 428: return `${error.environmentName ?? 'This environment'} needs confirmation. Try again and type its name.`;
    default: return `Something went wrong (${String(error.status)}).`;
  }
}
