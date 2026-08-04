import { useState } from "react";

type Props = {
  back: () => void;
  showMsg: (m: string, ok?: boolean) => void;
};

export default function Forgot({ back, showMsg }: Props) {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  function handle(e: any) {
    e.preventDefault();
    if (!email.trim()) {
      showMsg("enter email", false);
      return;
    }
    setDone(true);
    showMsg("check your email (demo only)", true);
  }

  return (
    <div className="auth-page">
      <div className="auth-box">
        <h2>Forgot Password</h2>
        <p className="sub">we will send a reset link</p>

        {done ? (
          <div>
            <p style={{ marginBottom: 16, fontSize: 14 }}>
              If account exists, link was sent.
            </p>
            <button
              className="btn btn-blue"
              style={{ width: "100%" }}
              onClick={back}
            >
              back to login
            </button>
          </div>
        ) : (
          <form onSubmit={handle}>
            <div className="form-group">
              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <button className="btn btn-blue" style={{ width: "100%" }}>
              Send Link
            </button>
          </form>
        )}

        <div className="auth-footer">
          <button type="button" onClick={back}>
            back
          </button>
        </div>
      </div>
    </div>
  );
}