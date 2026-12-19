import type { ReactNode } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { switchEnvironmentPath } from './switchEnvironmentPath';
import { useProjects } from './useProjects';

/** Project and environment selects; changing either keeps the current section. */
export function EnvironmentPicker(): ReactNode {
  const { project = '', env = '' } = useParams();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const projects = useProjects().data ?? [];
  const current = projects.find((candidate) => candidate.key === project);
  const go = (nextProject: string, nextEnvironment: string): void => {
    void navigate(switchEnvironmentPath(pathname, nextProject, nextEnvironment));
  };

  return (
    <div className="environment-picker">
      <label>
        Project
        <select value={project} onChange={(event) => {
          const next = projects.find((candidate) => candidate.key === event.target.value);
          go(event.target.value, next?.environments[0]?.key ?? env);
        }}>
          {projects.map((candidate) => <option key={candidate.key} value={candidate.key}>{candidate.name}</option>)}
        </select>
      </label>
      <label>
        Environment
        <select value={env} onChange={(event) => { go(project, event.target.value); }}>
          {(current?.environments ?? []).map((environment) => (
            <option key={environment.key} value={environment.key}>{environment.name}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
