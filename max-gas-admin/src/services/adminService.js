import api from "./api";

export async function getOverview() {
  const { data } = await api.get("/api/admin/overview/");
  return data;
}

export async function getReportsSummary(params = {}) {
  const { data } = await api.get("/api/admin/reports/summary/", { params });
  return data;
}

export async function createAgent(agentData) {
  const { data } = await api.post("/api/admin/users/agents/", agentData);
  return data;
}

export async function listAgents() {
  const { data } = await api.get("/api/admin/users/agents/");
  return data;
}

export async function createDriver(driverData) {
  const { data } = await api.post("/api/admin/users/drivers/", driverData);
  return data;
}

export async function listDrivers() {
  const { data } = await api.get("/api/admin/users/drivers/");
  return data;
}

export async function resetPassword(userId) {
  const { data } = await api.post("/api/admin/users/reset-password/", {
    user_id: userId,
  });
  return data;
}

// Sales
export async function listSales(params = {}) {
  const { data } = await api.get("/api/admin/sales/", { params });
  return data;
}

export async function getSale(id) {
  const { data } = await api.get(`/api/admin/sales/${id}/`);
  return data;
}

// Payments
export async function listMpesaTransactions(params = {}) {
  const { data } = await api.get("/api/admin/payments/mpesa/", { params });
  return data;
}

export async function getMpesaTransaction(id) {
  const { data } = await api.get(`/api/admin/payments/mpesa/${id}/`);
  return data;
}

// Logistics
export async function listDeliveries(params = {}) {
  const { data } = await api.get("/api/admin/logistics/deliveries/", { params });
  return data;
}

export async function getDelivery(id) {
  const { data } = await api.get(`/api/admin/logistics/deliveries/${id}/`);
  return data;
}

// Inventory
export async function listStockBalances(params = {}) {
  const { data } = await api.get("/api/admin/inventory/stock-balances/", { params });
  return data;
}

export async function listStockLedger(params = {}) {
  const { data } = await api.get("/api/admin/inventory/stock-ledger/", { params });
  return data;
}

export async function listTokens(params = {}) {
  const { data } = await api.get("/api/admin/inventory/tokens/", { params });
  return data;
}

export async function listProducts() {
  const { data } = await api.get("/api/admin/inventory/products/");
  return data;
}

export async function listCommissionLedger(params = {}) {
  const { data } = await api.get("/api/admin/commissions/ledger/", { params });
  return data;
}

export async function getLowStockThresholds() {
  const { data } = await api.get("/api/admin/inventory/low-stock-thresholds/");
  return data;
}

export async function updateLowStockThresholds(thresholds) {
  const { data } = await api.put("/api/admin/inventory/low-stock-thresholds/", {
    thresholds,
  });
  return data;
}

export async function getLowStockAgents() {
  const { data } = await api.get("/api/admin/inventory/low-stock/");
  return data;
}

// Emergency contacts
export async function listEmergencyContacts() {
  const { data } = await api.get("/api/admin/settings/emergency-contacts/");
  return data;
}

export async function createEmergencyContact(payload) {
  const { data } = await api.post("/api/admin/settings/emergency-contacts/", payload);
  return data;
}

export async function updateEmergencyContact(contactId, payload) {
  const { data } = await api.put(`/api/admin/settings/emergency-contacts/${contactId}/`, payload);
  return data;
}

export async function deleteEmergencyContact(contactId) {
  const { data } = await api.delete(`/api/admin/settings/emergency-contacts/${contactId}/`);
  return data;
}

// Per-agent commission/points overrides
export async function getAgentRuleOverride(agentId) {
  const { data } = await api.get(`/api/admin/loyalty/agent-overrides/${agentId}/`);
  return data;
}

export async function upsertAgentRuleOverride(agentId, payload) {
  const { data } = await api.put(`/api/admin/loyalty/agent-overrides/${agentId}/`, payload);
  return data;
}

export async function deleteAgentRuleOverride(agentId) {
  const { data } = await api.delete(`/api/admin/loyalty/agent-overrides/${agentId}/`);
  return data;
}

// Plant
export async function issueTokens(data) {
  const { data: resp } = await api.post("/api/admin/plant/issue-tokens/", data);
  return resp;
}

export async function issueDriverStock(payload) {
  const { data } = await api.post("/api/admin/plant/issue-driver-stock/", payload);
  return data;
}

export async function listDriverIssues(params = {}) {
  const { data } = await api.get("/api/admin/plant/driver-issues/", { params });
  return data;
}

// Loyalty
export async function getLoyaltySettings() {
  const { data } = await api.get("/api/admin/loyalty-settings/");
  return data;
}

export async function updateLoyaltySettings(data) {
  const { data: resp } = await api.put("/api/admin/loyalty-settings/", data);
  return resp;
}
