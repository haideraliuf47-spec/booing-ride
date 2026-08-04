import { createContext, useContext, useEffect, useState } from "react";
import { loginUser, logoutUser, registerUser, saveToken, removeToken } from "./api/client";
import { parseJwt } from "./utils";
import type { Role, UserInfo } from "./types";

type AuthCtxType = {
  user: UserInfo | null;
  loading: boolean;
  doLogin: (email: string, password: string) => Promise<void>;
  doRegister: (email: string, password: string, role: Role) => Promise<void>;
  doLogout: () => void;
};

const AuthCtx = createContext<AuthCtxType | null>(null);

export function AuthProvider({ children }: { children: any }) {
  const [user, setUser] = useState<UserInfo | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = localStorage.getItem("token");
    if (t) {
      const u = parseJwt(t);
      if (u) setUser(u);
      else removeToken();
    }
    setLoading(false);
  }, []);

  async function doLogin(email: string, password: string) {
    const res = await loginUser(email, password);
    saveToken(res.accessToken);
    const u = parseJwt(res.accessToken);
    if (u) setUser(u);
  }

  async function doRegister(email: string, password: string, role: Role) {
    const res = await registerUser(email, password, role);
    saveToken(res.accessToken);
    const u = parseJwt(res.accessToken);
    if (u) setUser(u);
  }

  function doLogout() {
    logoutUser().catch(() => {});
    removeToken();
    setUser(null);
  }

  return (
    <AuthCtx.Provider value={{ user, loading, doLogin, doRegister, doLogout }}>
      {children}
    </AuthCtx.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error("no auth");
  return ctx;
}
