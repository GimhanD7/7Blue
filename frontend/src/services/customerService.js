import { API_URL } from "./api";

const getHeaders = () => {
  const token = localStorage.getItem("token");
  return { "Content-Type": "application/json", Authorization: `Bearer ${token}` };
};

export const getCustomers = async (skip = 0, limit = 100) => {
  const response = await fetch(`${API_URL}/customers/?skip=${skip}&limit=${limit}`, { headers: getHeaders() });
  if (!response.ok) throw new Error("Failed to fetch customers");
  return response.json();
};

export const createCustomer = async (customerData) => {
  const response = await fetch(`${API_URL}/customers/`, {
    method: "POST", headers: getHeaders(), body: JSON.stringify(customerData)
  });
  if (!response.ok) {
    let errData;
    try { errData = await response.json(); } catch(e) {}
    throw new Error((errData && errData.detail) || "Failed to create customer");
  }
  return response.json();
};

export const updateCustomer = async (id, customerData) => {
  const response = await fetch(`${API_URL}/customers/${id}`, {
    method: "PUT", headers: getHeaders(), body: JSON.stringify(customerData)
  });
  if (!response.ok) throw new Error("Failed to update customer");
  return response.json();
};
