import type { UserInfo } from "./types";

export function parseJwt(token: string): UserInfo | null {
  try {
    const part = token.split(".")[1];
    const json = atob(part.replace(/-/g, "+").replace(/_/g, "/"));
    const data = JSON.parse(json);
    if (!data.sub || !data.email || !data.role) return null;
    if (data.exp && Date.now() >= data.exp * 1000) return null;
    return {
      id: data.sub,
      email: data.email,
      role: data.role,
    };
  } catch (err) {
    return null;
  }
}

export function formatDate(d: string) {
  try {
    return new Date(d).toLocaleString();
  } catch {
    return d;
  }
}

export function formatMoney(n: number) {
  return "$" + (n || 0).toFixed(2);
}
