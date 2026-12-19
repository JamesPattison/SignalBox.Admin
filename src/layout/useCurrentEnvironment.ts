import { useParams } from 'react-router';
import type { components } from '../api/schema';
import { useProjects } from './useProjects';

/** The environment in the route, once the projects have loaded. */
export function useCurrentEnvironment(): components['schemas']['EnvironmentResponse'] | undefined {
  const { project = '', env = '' } = useParams();
  const projects = useProjects().data ?? [];
  return projects.find((candidate) => candidate.key === project)?.environments.find((environment) => environment.key === env);
}
