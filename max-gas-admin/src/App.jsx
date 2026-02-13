import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/DashboardLayout";
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import CreateAgentPage from "./pages/CreateAgentPage";
import CreateDriverPage from "./pages/CreateDriverPage";
import AgentListPage from "./pages/AgentListPage";
import DriverListPage from "./pages/DriverListPage";
import SalesPage from "./pages/SalesPage";
import PaymentsPage from "./pages/PaymentsPage";
import DeliveriesPage from "./pages/DeliveriesPage";
import StockBalancesPage from "./pages/StockBalancesPage";
import StockLedgerPage from "./pages/StockLedgerPage";
import TokensPage from "./pages/TokensPage";
import IssueTokensPage from "./pages/IssueTokensPage";
import LoyaltySettingsPage from "./pages/LoyaltySettingsPage";

function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        element={
          <ProtectedRoute>
            <DashboardLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<DashboardPage />} />
        <Route path="agents/create" element={<CreateAgentPage />} />
        <Route path="drivers/create" element={<CreateDriverPage />} />
        <Route path="agents" element={<AgentListPage />} />
        <Route path="drivers" element={<DriverListPage />} />
        <Route path="sales" element={<SalesPage />} />
        <Route path="payments" element={<PaymentsPage />} />
        <Route path="deliveries" element={<DeliveriesPage />} />
        <Route path="inventory/balances" element={<StockBalancesPage />} />
        <Route path="inventory/ledger" element={<StockLedgerPage />} />
        <Route path="inventory/tokens" element={<TokensPage />} />
        <Route path="inventory/issue" element={<IssueTokensPage />} />
        <Route path="loyalty" element={<LoyaltySettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
