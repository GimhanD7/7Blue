import { API_URL } from "./api";

const getHeaders = () => {
  const token = localStorage.getItem("token");
  return { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
};

export const getSuppliers = async (skip = 0, limit = 100) => {
  const response = await fetch(`${API_URL}/suppliers/?skip=${skip}&limit=${limit}`, { headers: getHeaders() });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to fetch suppliers");
  }
  return response.json();
};

export const createSupplier = async (supplierData) => {
  const response = await fetch(`${API_URL}/suppliers/`, {
    method: "POST", headers: getHeaders(), body: JSON.stringify(supplierData)
  });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to create supplier");
  }
  return response.json();
};

export const getPurchaseBatches = async (skip = 0, limit = 100) => {
  const response = await fetch(`${API_URL}/suppliers/batches?skip=${skip}&limit=${limit}`, { headers: getHeaders() });
  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.detail || "Failed to fetch batches");
  }
  return response.json();
};

export const createPurchaseBatch = async (batchData) => {
  const response = await fetch(`${API_URL}/suppliers/batches`, {
    method: "POST", headers: getHeaders(), body: JSON.stringify(batchData)
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || "Failed to log batch");
  }
  return response.json();
};
