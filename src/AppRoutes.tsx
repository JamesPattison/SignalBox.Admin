import type { ReactNode } from 'react';
import { Route, Routes } from 'react-router';
import { AuditLogPage } from './audit/AuditLogPage';
import { AuthGate } from './auth/AuthGate';
import { ClientKeyListPage } from './clientKeys/ClientKeyListPage';
import { CompanyHome } from './company/CompanyHome';
import { AcceptInvitationPage } from './invite/AcceptInvitationPage';
import { PeoplePage } from './people/PeoplePage';
import { ActivityPage } from './activity/ActivityPage';
import { CompanySettingsPage } from './company/CompanySettingsPage';
import { ProductSettingsPage } from './products/ProductSettingsPage';
import { StaffCompaniesPage } from './staff/StaffCompaniesPage';
import { PlaceholderPage } from './components/PlaceholderPage';
import { DefinitionPage } from './flags/definition/DefinitionPage';
import { FlagEditorPage } from './flags/editor/FlagEditorPage';
import { FlagListPage } from './flags/FlagListPage';
import { CompanyLayout } from './layout/CompanyLayout';
import { RootRedirect } from './layout/RootRedirect';
import { Shell } from './layout/Shell';
import { SegmentEditorPage } from './segments/SegmentEditorPage';
import { SegmentListPage } from './segments/SegmentListPage';

/** Every route of the admin UI. Everything needs a signed-in person; pages live under `/c/:company`. */
export function AppRoutes(): ReactNode {
  return (
    <Routes>
      <Route element={<AuthGate />}>
        <Route index element={<RootRedirect />} />
        <Route path="staff" element={<StaffCompaniesPage />} />
        <Route path="c/:company" element={<CompanyLayout />}>
          <Route index element={<CompanyHome />} />
          <Route path="people" element={<PeoplePage />} />
          <Route path="activity" element={<ActivityPage />} />
          <Route path="settings" element={<CompanySettingsPage />} />
          <Route path="p/:product/settings" element={<ProductSettingsPage />} />
          <Route path="p/:product/e/:env" element={<Shell />}>
            <Route index element={<FlagListPage />} />
            <Route path="flags" element={<FlagListPage />} />
            <Route path="flags/:flagKey" element={<FlagEditorPage />} />
            <Route path="flags/:flagKey/definition" element={<DefinitionPage />} />
            <Route path="segments" element={<SegmentListPage />} />
            <Route path="segments/:segmentKey" element={<SegmentEditorPage />} />
            <Route path="client-keys" element={<ClientKeyListPage />} />
            <Route path="audit" element={<AuditLogPage />} />
          </Route>
        </Route>
      </Route>
      <Route path="invite/:token" element={<AcceptInvitationPage />} />
      <Route path="*" element={<PlaceholderPage title="Not found" />} />
    </Routes>
  );
}
