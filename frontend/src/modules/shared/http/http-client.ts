import axios, { AxiosError, AxiosRequestConfig } from "axios";
import { cookies } from "next/headers";

export class ApiError extends Error {
  status: number;
  data?: any;

  constructor(status: number, message: string, data?: any) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

export async function serverFetch<T = any>(
  path: string,
  options?: AxiosRequestConfig,
): Promise<T> {
  try {
    const cookieStore = await cookies();

    const cookieHeader = cookieStore
      .getAll()
      .map((c) => `${c.name}=${c.value}`)
      .join("; ");

    const response = await axios({
      baseURL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL,
      url: path,
      method: options?.method || "GET",
      data: options?.data,
      params: options?.params,
      headers: {
        ...(options?.headers || {}),
        cookie: cookieHeader,
      },
    });

    return response.data as T;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      const err = error as AxiosError<any>;
      console.log(err);
      throw new ApiError(
        err.response?.status || 500,
        err.response?.data?.message || err.message,
        err.response?.data,
      );
    }

    throw new ApiError(500, "Unknown server error", error);
  }
}
