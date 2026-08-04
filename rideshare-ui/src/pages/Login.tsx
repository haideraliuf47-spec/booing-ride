import { useState } from "react";
import { useAuth } from "../AuthContext";

type Props = {
  goRegister: () => void;
  goForgot: () => void;
  showMsg: (m: string, ok?: boolean) => void;
};

export default function Login({ goRegister, goForgot, showMsg }: Props) {
  const { doLogin } = useAuth();
  const [email, setEmail] = useState("");
  const [pass, setPass] = useState("");
  const [busy, setBusy] = useState(false);
  const [emailErr, setEmailErr] = useState("");
  const [passErr, setPassErr] = useState("");

  async function handleSubmit(e: any) {
    e.preventDefault();
    setEmailErr("");
    setPassErr("");

    let hasError = false;
    if (!email.trim()) {
      setEmailErr("required");
      hasError = true;
    }
    if (!pass) {
      setPassErr("required");
      hasError = true;
    }
    if (hasError) return;

    setBusy(true);
    try {
      await doLogin(email.trim(), pass);
      showMsg("logged in", true);
    } catch (err: any) {
      showMsg(err.message || "login failed", false);
    }
    setBusy(false);
  }

  return (
    <div className="auth-page">
      <div className="auth-box">
        <h2>Login</h2>
        <p className="sub">enter your email and password</p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@email.com"
            />
            {emailErr && <div className="err">{emailErr}</div>}
          </div>

          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              value={pass}
              onChange={(e) => setPass(e.target.value)}
            />
            {passErr && <div className="err">{passErr}</div>}
          </div>

          <div style={{ textAlign: "right", marginBottom: 12 }}>
            <button
              type="button"
              onClick={goForgot}
              style={{ background: "none", border: "none", color: "#2563eb", fontSize: 13 }}
            >
              forgot password?
            </button>
          </div>

          <button className="btn btn-blue" style={{ width: "100%" }} disabled={busy}>
            {busy ? "please wait..." : "Login"}
          </button>
        </form>

        <div className="auth-footer">
          no account?{" "}
          <button type="button" onClick={goRegister}>
            register
          </button>
        </div>
      </div>
    </div>
  );
}