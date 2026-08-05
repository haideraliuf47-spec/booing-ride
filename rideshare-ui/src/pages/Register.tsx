import { useState } from "react";
import { useAuth } from "../AuthContext";
import type { Role } from "../types";

type Props = {
  goLogin: () => void;
  showMsg: (m: string, ok?: boolean) => void;
};

export default function Register({ goLogin, showMsg }: Props) {
  const auth = useAuth();
  const [role, setRole] = useState<Role>("CUSTOMER");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const passwordTooShort = password.length > 0 && password.length < 8;
  
  async function handleSubmit(e: any) {
    e.preventDefault();

    if (!email || !password) {
      showMsg("fill all fields", false);
      return;
    }
    if (passwordTooShort) {
      showMsg("password needs 8+ chars", false);
      return;
    }

    setBusy(true);
    try {
      await auth.doRegister(email.trim(), password, role);
      showMsg("account created", true);
    } catch (err: any) {
      showMsg(err.message || "failed", false);
    }
    setBusy(false);
  }

  return (
    <div className="auth-page">
      <div className="auth-box">
        <h2>Create Account</h2>
        <p className="sub">pick customer or driver</p>

        <div className="role-row">
          <button
            type="button"
            className={"role-btn" + (role === "CUSTOMER" ? " sel" : "")}
            onClick={() => setRole("CUSTOMER")}
          >
            <strong>Customer</strong>
            <span>book rides</span>
          </button>
          <button
            type="button"
            className={"role-btn" + (role === "DRIVER" ? " sel" : "")}
            onClick={() => setRole("DRIVER")}
          >
            <strong>Driver</strong>
            <span>earn money</span>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}/>
          </div>
           <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {passwordTooShort && <div className="err">password must be 8+ characters</div>}
          </div>
          <button className="btn btn-blue" style={{ width: "100%" }} disabled={busy}>
            {busy ? "creating..." : "Register"}
          </button>
        </form>

        <div className="auth-footer">
          already have account?{" "}
          <button type="button" onClick={goLogin}>
            login
          </button>
        </div>
      </div>
    </div>
  );
}