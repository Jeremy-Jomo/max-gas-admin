import api from "./api";

export async function getOverview() {
  const { data } = await api.get("/api/admin/overview/");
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

// Plant
export async function issueTokens(data) {
  const { data: resp } = await api.post("/api/admin/plant/issue-tokens/", data);
  return resp;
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
