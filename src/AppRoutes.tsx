import type { ReactNode } from 'react';
import { Route, Routes } from 'react-router';
import { AuditLogPage } from './audit/AuditLogPage';
import { ClientKeyListPage } from './clientKeys/ClientKeyListPage';
import { PlaceholderPage } from './components/PlaceholderPage';
import { DefinitionPage } from './flags/definition/DefinitionPage';
import { FlagEditorPage } from './flags/editor/FlagEditorPage';
import { FlagListPage } from './flags/FlagListPage';
import { RootRedirect } from './layout/RootRedirect';
import { Shell } from './layout/Shell';
import { SegmentEditorPage } from './segments/SegmentEditorPage';
import { SegmentListPage } from './segments/SegmentListPage';

/** Every route of the admin UI. */
export function AppRoutes(): ReactNode {
  return (
    <Routes>
      <Route index element={<RootRedirect />} />
      <Route path=":project/:env" element={<Shell />}>
        <Route index element={<FlagListPage />} />
        <Route path="flags" element={<FlagListPage />} />
        <Route path="flags/:flagKey" element={<FlagEditorPage />} />
        <Route path="flags/:flagKey/definition" element={<DefinitionPage />} />
        <Route path="segments" element={<SegmentListPage />} />
        <Route path="segments/:segmentKey" element={<SegmentEditorPage />} />
        <Route path="client-keys" element={<ClientKeyListPage />} />
        <Route path="audit" element={<AuditLogPage />} />
      </Route>
      <Route path="*" element={<PlaceholderPage title="Not found" />} />
    </Routes>
  );
}
