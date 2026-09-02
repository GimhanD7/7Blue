import { api } from "./api";

export const getCashSession   = ()            => api.get("/cash/session/current").then(r => r.data);
export const openCashSession  = (balance)     => api.post("/cash/session/open",  { opening_balance: balance }).then(r => r.data);
export const closeCashSession = (payload)     => api.post("/cash/session/close", payload).then(r => r.data);
export const addTransaction       = (payload)     => api.post("/cash/transaction",        payload).then(r => r.data);
export const autoCloseCashSession = ()            => api.post("/cash/session/auto-close").then(r => r.data).catch(() => null);
export const getCashHistory       = (limit = 20)  => api.get(`/cash/history?limit=${limit}`).then(r => r.data);
