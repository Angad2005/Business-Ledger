import { createHashRouter, Navigate } from "react-router-dom";
import Layout from "../components/Layout";
import DashboardPage from "../features/dashboard/DashboardPage";
import CommitmentsPage from "../features/commitments/CommitmentsPage";
import PromisePassportPage from "../features/commitments/PromisePassportPage";
import RiskCenterPage from "../features/risk-center/RiskCenterPage";
import DriftRadarPage from "../features/drift/DriftRadarPage";
import RecoveryQueuePage from "../features/recovery/RecoveryQueuePage";
import IssuePanelPage from "../features/issue-panel/IssuePanelPage";
import ActionQueuePage from "../features/action-queue/ActionQueuePage";
import AccountsPage from "../features/accounts/AccountsPage";
import IntegrationsPage from "../features/integrations/IntegrationsPage";

export const router = createHashRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: "commitments", element: <CommitmentsPage /> },
      { path: "commitments/:id", element: <PromisePassportPage /> },
      { path: "risk", element: <RiskCenterPage /> },
      { path: "drift", element: <DriftRadarPage /> },
      { path: "recovery", element: <RecoveryQueuePage /> },
      { path: "actions", element: <ActionQueuePage /> },
      { path: "accounts", element: <AccountsPage /> },
      { path: "integrations", element: <IntegrationsPage /> },
      { path: "*", element: <Navigate to="/" replace /> },
    ],
  },
  {
    path: "/issue-panel",
    element: <IssuePanelPage />,
  },
]);
