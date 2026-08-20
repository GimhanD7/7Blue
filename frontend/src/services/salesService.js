import { API_URL } from "./api";

const getHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`
  };
};

export const createSale = async (saleData) => {
  const response = await fetch(`${API_URL}/sales/`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(saleData)
  });
  
  if (!response.ok) {
    const errorData = await response.json();
    throw new Error(errorData.detail || "Failed to process sale");
  }
  
  return response.json();
};

export const getSalesHistory = async (skip = 0, limit = 100) => {
  const response = await fetch(`${API_URL}/sales/?skip=${skip}&limit=${limit}`, {
    headers: getHeaders()
  });
  
  if (!response.ok) throw new Error("Failed to fetch sales history");
  
  return response.json();
};

export const getTodaySalesSummary = async () => {
  const response = await fetch(`${API_URL}/sales/summary/today`, {
    headers: getHeaders()
  });
  
  if (!response.ok) throw new Error("Failed to fetch today's sales summary");
  
  return response.json();
};

export const getDailyReport = async (dateStr = "") => {
  const url = dateStr ? `${API_URL}/sales/report/daily?date=${dateStr}` : `${API_URL}/sales/report/daily`;
  const response = await fetch(url, { headers: getHeaders() });
  
  if (!response.ok) throw new Error("Failed to fetch daily report");
  
  return response.json();
};
