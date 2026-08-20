import { API_URL } from "./api";

export const getAuditLogs = async (skip = 0, limit = 100, userId = null, action = null) => {
  const params = new URLSearchParams();
  params.append("skip", skip);
  params.append("limit", limit);
  if (userId) params.append("user_id", userId);
  if (action) params.append("action", action);

  const token = localStorage.getItem("token");
  const response = await fetch(`${API_URL}/audit/?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${token}`
    }
  });
  
  if (!response.ok) {
    throw new Error("Failed to fetch audit logs");
  }
  
  return response.json();
};
