import type { ReactNode } from 'react';
import { Navigate } from 'react-router';
import { useProjects } from './useProjects';

/** Opens the first project's first environment. */
export function RootRedirect(): ReactNode {
  const projects = useProjects();
  const project = projects.data?.[0];
  const environment = project?.environments[0];
  if (project === undefined || environment === undefined) {
    return <p className="page-status">{projects.isError ? 'Could not load projects.' : 'Loading…'}</p>;
  }

  return <Navigate to={`/${project.key}/${environment.key}/flags`} replace />;
}
