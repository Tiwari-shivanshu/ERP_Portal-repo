export const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";

async function request(path, options = {}, token) {
  const headers = {
    "Content-Type": "application/json",
    ...(options.headers || {})
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers
    });

    const contentType = response.headers.get("content-type") || "";
    const payload = contentType.includes("application/json")
      ? await response.json()
      : await response.text();

    if (!response.ok) {
      const message =
        typeof payload === "object" && payload?.detail
          ? payload.detail
          : "Request failed";
      throw new Error(message);
    }

    return payload;
  } catch (error) {
    if (error instanceof TypeError) {
      throw new Error(
        `Cannot connect to backend at ${API_BASE}. Make sure the API server is running and reachable.`
      );
    }

    throw error;
  }
}

export const api = {
  get(path, token, params) {
    const url = params
      ? `${path}?${new URLSearchParams(
          Object.entries(params).reduce((acc, [key, value]) => {
            if (value !== undefined && value !== null && value !== "") {
              acc[key] = value;
            }
            return acc;
          }, {})
        )}`
      : path;

    return request(url, { method: "GET" }, token);
  },
  post(path, body, token) {
    return request(
      path,
      {
        method: "POST",
        body: JSON.stringify(body)
      },
      token
    );
  },
  delete(path, token) {
    return request(path, { method: "DELETE" }, token);
  }
};
