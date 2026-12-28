const API = import.meta.env.VITE_API_URL ?? "/api"

export async function apiRequest<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      ...(init?.body ? { "content-type": "application/json" } : {}),
      ...init?.headers,
    },
  })
  if (!response.ok) {
    let message = "Có lỗi xảy ra."
    try {
      const data: unknown = await response.json()
      if (
        typeof data === "object" &&
        data !== null &&
        "message" in data &&
        typeof data.message === "string"
      ) {
        message = data.message
      }
    } catch {
      message = "Có lỗi xảy ra."
    }
    throw new Error(message)
  }
  return (await response.json()) as T
}
