import { API_URL } from "./api";

const getHeaders = () => {
  const token = localStorage.getItem("token");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
};

const extractErrorMessage = (errorData, defaultMessage) => {
  if (errorData && errorData.detail) {
    if (typeof errorData.detail === "string") {
      return errorData.detail;
    }
    if (Array.isArray(errorData.detail)) {
      return errorData.detail.map(err => err.msg).join(", ");
    }
  }
  return defaultMessage;
};

export const getUsers = async (skip = 0, limit = 100) => {
  const response = await fetch(`${API_URL}/users/?skip=${skip}&limit=${limit}`, {
    headers: getHeaders(),
  });
  if (!response.ok) throw new Error("Failed to fetch users");
  return response.json();
};

export const createUser = async (userData) => {
  const response = await fetch(`${API_URL}/users/`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(userData),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(extractErrorMessage(errorData, "Failed to create user"));
  }
  return response.json();
};

export const updateUser = async (userId, userData) => {
  const response = await fetch(`${API_URL}/users/${userId}`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(userData),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(extractErrorMessage(errorData, "Failed to update user"));
  }
  return response.json();
};

export const deleteUser = async (userId) => {
  const response = await fetch(`${API_URL}/users/${userId}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(extractErrorMessage(errorData, "Failed to delete user"));
  }
  return response.json();
};
