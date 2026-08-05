const API = "http://localhost:3000";

function getToken() {
  return localStorage.getItem("token");
}

export function saveToken(t: string) {
  localStorage.setItem("token", t);
}

export function removeToken() {
  localStorage.removeItem("token");
}

export async function request(path: string, options: any = {}) {
  const headers: any = {
    "Content-Type": "application/json",
  };

  if (options.auth !== false) {
    const t = getToken();
    if (t) headers["Authorization"] = "Bearer " + t;
  }

  const res = await fetch(API + path, {
    method: options.method || "GET",
    headers: headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  let data: any = null;
  try {
    data = await res.json();
  } catch (e) {
    data = {};
  }

   if (res.status === 401 && options.auth !== false) {
    removeToken();
    window.location.reload();
  }

  if (!res.ok) {
    let msg = "Something went wrong";
    if (data && data.message) {
      if (Array.isArray(data.message)) msg = data.message.join(", ");
      else msg = data.message;
    }
    throw new Error(msg);
  }

  return data;
}

export function registerUser(email: string, password: string, role: string) {
  return request("/auth/register", {
    method: "POST",
    body: { email, password, role },
    auth: false,
  });
}

export function loginUser(email: string, password: string) {
  return request("/auth/login", {
    method: "POST",
    body: { email, password },
    auth: false,
  });
}

export function logoutUser() {
  return request("/auth/logout", { method: "POST" });
}

export function createRide(pickup: string, drop: string) {
  return request("/rides", {
    method: "POST",
    body: { pickupLocation: pickup, dropLocation: drop },
  });
}

export function getMyRides() {
  return request("/rides");
}

export function getAvailableRides() {
  return request("/rides/available");
}

export function getRide(id: string) {
  return request("/rides/" + id);
}

export function cancelRide(id: string) {
  return request("/rides/" + id + "/cancel", { method: "PATCH" });
}

export function acceptRide(id: string) {
  return request("/rides/" + id + "/accept", { method: "PATCH" });
}

export function startRide(id: string) {
  return request("/rides/" + id + "/start", { method: "PATCH" });
}

export function completeRide(id: string) {
  return request("/rides/" + id + "/complete", { method: "PATCH" });
}

export function getEarnings() {
  return request("/drivers/earnings");
}
