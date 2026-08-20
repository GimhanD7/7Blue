import { API_URL } from "./api";

const getHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`
  };
};

export const getInventoryItems = async (skip = 0, limit = 100) => {
  const response = await fetch(`${API_URL}/inventory/?skip=${skip}&limit=${limit}`, {
    headers: getHeaders()
  });
  if (!response.ok) throw new Error("Failed to fetch inventory items");
  return response.json();
};

export const getLowStockCount = async () => {
  const response = await fetch(`${API_URL}/inventory/low-stock/count`, {
    headers: getHeaders()
  });
  if (!response.ok) throw new Error("Failed to fetch low stock count");
  return response.json();
};

export const createInventoryItem = async (itemData) => {
  const response = await fetch(`${API_URL}/inventory/`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(itemData)
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || "Failed to create item");
  }
  return response.json();
};

export const updateInventoryItem = async (itemId, itemData) => {
  const response = await fetch(`${API_URL}/inventory/${itemId}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(itemData)
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || "Failed to update item");
  }
  return response.json();
};

export const adjustInventoryStock = async (itemId, quantityChange, reason) => {
  const response = await fetch(`${API_URL}/inventory/${itemId}/adjust`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify({ quantity_change: quantityChange, reason })
  });
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || "Failed to adjust stock");
  }
  return response.json();
};
