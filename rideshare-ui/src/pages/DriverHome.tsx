import { useEffect, useState } from "react";
import { acceptRide, getAvailableRides, getEarnings } from "../api/client";
import { formatDate, formatMoney } from "../utils";
import { useToast } from "../ToastContext";
import { getSocket } from "../socket";
import type { EarningsData, RideItem } from "../types";

export default function DriverHome({ goAvailable }: { goAvailable: () => void }) {
  const { showMsg } = useToast();
  const [available, setAvailable] = useState<RideItem[]>([]);
  const [earn, setEarn] = useState<EarningsData | null>(null);
  const [wait, setWait] = useState(true);
  const [acceptingId, setAcceptingId] = useState("");

  function loadAll() {
    setWait(true);
    Promise.all([getAvailableRides(), getEarnings()])
      .then(([a, e]) => {
        const arr = Array.isArray(a) ? a : a?.data || [];
        setAvailable(arr);
        setEarn(e);
      })
      .catch((err) => showMsg(err.message, false))
      .finally(() => setWait(false));
  }

  useEffect(() => {
    loadAll();

    if (typeof Notification !== "undefined" && Notification.permission === "default") {
      Notification.requestPermission();
    }

    const socket = getSocket();
    if (!socket) return;
    const onNewRide = (ride: RideItem) => {
      showMsg("Nayi ride request aayi hay!", true);
      if (typeof Notification !== "undefined" && Notification.permission === "granted") {
        new Notification("Nayi Ride Request", {
          body: `${ride.pickupLocation} → ${ride.dropLocation}`,
        });
      }
      setAvailable((prev) => [ride, ...prev]);
    };
    const onRemoved = ({ rideId }: { rideId: string }) => {
      setAvailable((prev) => prev.filter((r) => r._id !== rideId));
    };
    socket.on("ride:new", onNewRide);
    socket.on("ride:removed", onRemoved);
    return () => {
      socket.off("ride:new", onNewRide);
      socket.off("ride:removed", onRemoved);
    };
  }, []);

  async function onAccept(rideId: string) {
    setAcceptingId(rideId);
    try {
      await acceptRide(rideId);
      showMsg("accepted!", true);
      loadAll();
    } catch (err: any) {
      showMsg(err.message, false);
    }
    setAcceptingId("");
  }

  if (wait) return <div className="loading">loading dashboard...</div>;

  return (
    <div>
      <h1>Driver Dashboard</h1>
      <div className="cards">
        <div className="card">
          <div className="lbl">Earnings</div>
          <div className="val">{formatMoney(earn?.totalEarnings || 0)}</div>
        </div>
        <div className="card">
          <div className="lbl">Completed</div>
          <div className="val">{earn?.completedRides || 0}</div>
        </div>
        <div className="card">
          <div className="lbl">Available now</div>
          <div className="val">{available.length}</div>
        </div>
      </div>

      <div className="panel">
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
          <h3 style={{ margin: 0 }}>Nearby Requests</h3>
          <button className="btn btn-gray btn-sm" onClick={goAvailable}>
            see all
          </button>
        </div>
        {available.length === 0 && <div className="empty">no requests right now</div>}
        {available.slice(0, 5).map((r) => (
          <div className="ride-item" key={r._id}>
            <div className="info">
              <strong>
                {r.pickupLocation} → {r.dropLocation}
              </strong>
              <span>{formatDate(r.createdAt)}</span>
            </div>
            <span style={{ fontWeight: 700 }}>{formatMoney(r.fare)}</span>
            <button
              className="btn btn-blue btn-sm"
              disabled={acceptingId === r._id}
              onClick={() => onAccept(r._id)}
            >
              {acceptingId === r._id ? "..." : "Accept"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}