// One helper that every page uses to call the backend with the Fetch API.
// In development the Vite proxy sends "/api" to the backend.
// After deployment, set VITE_API_URL in the client .env file.

const API_URL = (import.meta.env.VITE_API_URL || "/api").replace(/\/+$/, "");

export async function apiRequest(path, method = "GET", body = null, token = null) {
  const headers = { "Content-Type": "application/json" };

  if (token) {
    headers.Authorization = "Bearer " + token;
  }

  let response;
  try {
    response = await fetch(API_URL + path, {
      method: method,
      headers: headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    throw new Error("Cannot connect to the server. Is the backend running?");
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || "Something went wrong");
    error.status = response.status;
    throw error;
  }

  return data;
}
