import { Routes, Route, Navigate, useNavigate, useParams } from "react-router-dom";
import { AuthProvider, useAuth } from "./AuthContext";
import { ToastProvider } from "./ToastContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import Layout from "./components/Layout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Forgot from "./pages/Forgot";
import CustomerHome from "./pages/CustomerHome";
import MyRides from "./pages/MyRides";
import RideDetail from "./pages/RideDetail";
import DriverHome from "./pages/DriverHome";
import Available from "./pages/Available";
import Earnings from "./pages/Earnings";
import Profile from "./pages/Profile";
import "./styles/app.css";

function RideDetailRoute() {
  const { id } = useParams();
  const navigate = useNavigate();
  if (!id) return <Navigate to="/customer/rides" replace />;
  return <RideDetail id={id} back={() => navigate("/customer/rides")} />;
}

function CustomerHomeRoute() {
  const navigate = useNavigate();
  return (
    <CustomerHome
      goHistory={() => navigate("/customer/rides")}
      goDetail={(id) => navigate(`/customer/rides/${id}`)}
    />
  );
}

function MyRidesRoute() {
  const navigate = useNavigate();
  return <MyRides openDetail={(id) => navigate(`/customer/rides/${id}`)} />;
}

function DriverHomeRoute() {
  const navigate = useNavigate();
  return <DriverHome goAvailable={() => navigate("/driver/available")} />;
}

function AppInner() {
  const { user } = useAuth();

  return (
    <Routes>
      <Route path="/login" element={user ? <Navigate to="/" replace /> : <Login />} />
      <Route path="/register" element={user ? <Navigate to="/" replace /> : <Register />} />
      <Route path="/forgot" element={user ? <Navigate to="/" replace /> : <Forgot />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/profile" element={<Profile />} />

          <Route element={<ProtectedRoute allow={["CUSTOMER"]} />}>
            <Route path="/customer/home" element={<CustomerHomeRoute />} />
            <Route path="/customer/rides" element={<MyRidesRoute />} />
            <Route path="/customer/rides/:id" element={<RideDetailRoute />} />
          </Route>

          <Route element={<ProtectedRoute allow={["DRIVER"]} />}>
            <Route path="/driver/home" element={<DriverHomeRoute />} />
            <Route path="/driver/available" element={<Available />} />
            <Route path="/driver/earnings" element={<Earnings />} />
          </Route>
        </Route>
      </Route>

      <Route
        path="/"
        element={
          !user ? (
            <Navigate to="/login" replace />
          ) : user.role === "CUSTOMER" ? (
            <Navigate to="/customer/home" replace />
          ) : (
            <Navigate to="/driver/home" replace />
          )
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <AppInner />
      </AuthProvider>
    </ToastProvider>
  );
}