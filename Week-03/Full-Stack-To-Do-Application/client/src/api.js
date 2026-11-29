const apiBaseUrl = import.meta.env.VITE_API_URL || "";

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

export async function apiRequest(path, { token, body, headers, ...options } = {}) {
  const isFormData = typeof FormData !== "undefined" && body instanceof FormData;
  const requestHeaders = { Accept: "application/json", ...headers };

  if (body !== undefined && !isFormData) {
    requestHeaders["Content-Type"] = "application/json";
  }
  if (token) {
    requestHeaders.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    headers: requestHeaders,
    body:
      body === undefined || isFormData
        ? body
        : JSON.stringify(body),
  });
  const payload = response.status === 204 ? null : await response.json();

  if (!response.ok) {
    throw new ApiError(
      payload?.error?.message || "The request could not be completed.",
      response.status,
    );
  }

  return payload?.data;
}
