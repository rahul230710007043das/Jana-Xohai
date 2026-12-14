import Constants from "expo-constants";
import { Platform } from "react-native";

const metroHost = Constants.expoConfig?.hostUri?.split(":")[0];
const localHost = Platform.OS === "web" ? "127.0.0.1" : metroHost || "127.0.0.1";
export const base = (
  process.env.EXPO_PUBLIC_API_URL || `http://${localHost}:8000/api/v1`
).replace(/\/$/, "");

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
  }
}
export async function call<T>(
  path: string,
  token = "",
  method = "GET",
  body?: object,
  extra: Record<string, string> = {},
): Promise<T> {
  const multipart = body instanceof FormData;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 45000);
  try {
    const response = await fetch(base + path, {
      method,
      signal: controller.signal,
      headers: {
        ...(token ? { Authorization: "Bearer " + token } : {}),
        ...(body && !multipart ? { "Content-Type": "application/json" } : {}),
        ...extra,
      },
      body: body ? (multipart ? body : JSON.stringify(body)) : undefined,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok)
      throw new ApiError(
        response.status,
        typeof data.detail === "string"
          ? data.detail
          : "Request failed (" +
              response.status +
              "). Check your input and retry.",
      );
    return data as T;
  } catch (error) {
    if (error instanceof TypeError && Platform.OS === "android") {
      throw new Error(`Could not reach the API at ${base}. Check that the API is running and the phone can reach the computer.`);
    }
    throw error;
  } finally {
    clearTimeout(timer);
  }
}
