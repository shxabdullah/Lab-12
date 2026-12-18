import axios, { type AxiosRequestConfig } from "axios";

const DEFAULT_NEST_API_URL = "http://127.0.0.1:3000";

export async function forwardToNest(path: string, init?: AxiosRequestConfig) {
  const baseUrl = (process.env.NEST_API_URL || DEFAULT_NEST_API_URL).replace(/\/$/, "");
  try {
    const response = await axios.request<string>({
      ...init,
      baseURL: baseUrl,
      url: path,
      responseType: "text",
      validateStatus: () => true,
    });
    const headers = new Headers({
      "Content-Type": String(response.headers["content-type"] || "application/json"),
    });
    for (const name of ["X-Request-Id", "Server-Timing"]) {
      const value = response.headers[name.toLowerCase()];
      if (value) headers.set(name, String(value));
    }
    return new Response(response.data, {
      status: response.status,
      headers,
    });
  } catch (error) {
    console.error("NestJS API request failed", error instanceof Error ? error.message : "Unknown error");
    return Response.json(
      { error: "The store backend is unavailable. Start NestJS on port 3000 and try again." },
      { status: 503 },
    );
  }
}
