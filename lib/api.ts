"use client";

import { getSupabaseBrowserClient } from "@/lib/supabase";

export class ApiError extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

async function authHeaders() {
  const supabase = getSupabaseBrowserClient();
  if (!supabase) throw new ApiError(500, "Supabase is not configured.");
  const { data, error } = await supabase.auth.getSession();
  if (error) throw new ApiError(401, error.message);
  const token = data.session?.access_token;
  if (!token) throw new ApiError(401, "Sign in to continue.");
  return { Authorization: `Bearer ${token}` };
}

export async function api<T>(
  path: string,
  init: RequestInit = {},
  authenticated = true,
): Promise<T> {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "");
  if (!baseUrl) throw new ApiError(500, "The Lumabela API URL is not configured.");

  const headers = new Headers(init.headers);
  if (!headers.has("Content-Type") && init.body) headers.set("Content-Type", "application/json");
  if (authenticated) {
    const auth = await authHeaders();
    headers.set("Authorization", auth.Authorization);
  }

  const response = await fetch(`${baseUrl}${path}`, { ...init, headers });
  if (response.status === 204) return undefined as T;
  const text = await response.text();
  const payload = text ? JSON.parse(text) : null;
  if (!response.ok) {
    const detail = typeof payload?.detail === "string"
      ? payload.detail
      : Array.isArray(payload?.detail)
        ? payload.detail.map((item: { msg?: string }) => item.msg).filter(Boolean).join(", ")
        : "The request could not be completed.";
    throw new ApiError(response.status, detail);
  }
  return payload as T;
}
