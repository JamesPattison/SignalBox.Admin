import { useParams } from 'react-router';

/** The project and environment keys from the route. */
export function useEnvironmentParams(): { project: string; env: string } {
  const { project = '', env = '' } = useParams();
  return { project, env };
}
