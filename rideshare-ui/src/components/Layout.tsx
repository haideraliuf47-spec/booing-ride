import { NavLink, Outlet } from "react-router-dom";
import { useAuth } from "../AuthContext";

export default function Layout() {
  const { user, doLogout } = useAuth();
  if (!user) return null;

  const isCustomer = user.role === "CUSTOMER";
  const isDriver = user.role === "DRIVER";
  const navClass = ({ isActive }: { isActive: boolean }) => "nav" + (isActive ? " on" : "");

  return (
    <div className="layout">
      <div className="side">
        <div className="logo">RideShare</div>
        {isCustomer && (
          <>
            <NavLink className={navClass} to="/customer/home">Dashboard</NavLink>
            <NavLink className={navClass} to="/customer/rides">My Rides</NavLink>
          </>
        )}
        {isDriver && (
          <>
            <NavLink className={navClass} to="/driver/home">Dashboard</NavLink>
            <NavLink className={navClass} to="/driver/available">Available</NavLink>
            <NavLink className={navClass} to="/driver/earnings">Earnings</NavLink>
          </>
        )}
        <NavLink className={navClass} to="/profile">Profile</NavLink>
        <button className="logout-btn" onClick={doLogout}>Logout</button>
      </div>
      <div className="main">
        <div className="top">
          <div className="user-info">
            <div className="avatar">{user.email.slice(0, 2).toUpperCase()}</div>
            <div>
              <div style={{ fontWeight: 600 }}>{user.email.split("@")[0]}</div>
              <div style={{ fontSize: 11, color: "#94a3b8" }}>{user.role}</div>
            </div>
          </div>
        </div>
        <div className="content">
          <Outlet />
        </div>
      </div>
    </div>
  );
}