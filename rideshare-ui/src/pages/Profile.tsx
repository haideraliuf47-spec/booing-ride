import { useAuth } from "../AuthContext";

export default function Profile() {
  const { user } = useAuth();
  const name = user?.email ? user.email.split("@")[0] : "-";
  const initials = name.slice(0, 2).toUpperCase();

  return (
    <div>
      <h1>Profile</h1>
      <div className="panel" style={{ maxWidth: 400 }}>
        <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 20 }}>
          <div className="avatar" style={{ width: 48, height: 48, fontSize: 16 }}>
            {initials}
          </div>
          <div>
            <div style={{ fontWeight: 700 }}>{name}</div>
            <div style={{ fontSize: 13, color: "#64748b" }}>{user?.role}</div>
          </div>
        </div>
        <div style={{ fontSize: 14 }}>
          <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #f1f5f9" }}>
            <span style={{ color: "#64748b" }}>Email</span>
            <span>{user?.email}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0", borderBottom: "1px solid #f1f5f9" }}>
            <span style={{ color: "#64748b" }}>Role</span>
            <span>{user?.role}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0" }}>
            <span style={{ color: "#64748b" }}>User ID</span>
            <span style={{ fontSize: 12 }}>{user?.id?.slice(0, 12)}...</span>
          </div>
        </div>
      </div>
    </div>
  );
}
