import { useEffect, useState } from "react";
import { getMyRides } from "../api/client";
import { formatDate, formatMoney } from "../utils";
import type { RideItem, RideStatus } from "../types";

export default function MyRides({
  openDetail,
  showMsg,
}: {
  openDetail: (id: string) => void;
  showMsg: (m: string, ok?: boolean) => void;
}) {
  const [rides, setRides] = useState<RideItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<string>("All");

  useEffect(() => {
    let cancelled = false;
    getMyRides()
      .then((res) => {
        if (cancelled) return;
        const arr = Array.isArray(res) ? res : res?.data || [];
        setRides(arr);
      })
      .catch((err) => {
        if (!cancelled) showMsg(err.message, false);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const tabs = ["All", "REQUESTED", "IN_PROGRESS", "COMPLETED", "CANCELLED"];
  let filtered = rides;
  if (tab !== "All") {
    filtered = rides.filter((x) => x.status === tab);
  }

  return (
    <div>
      <h1>My Rides</h1>
      <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
        {tabs.map((t) => (
          <button
            key={t}
            className={"btn btn-sm " + (tab === t ? "btn-blue" : "btn-gray")}
            onClick={() => setTab(t)}
          >
            {t === "IN_PROGRESS" ? "In Progress" : t}
          </button>
        ))}
      </div>
      <div className="panel">
        {loading && <div className="loading">loading rides...</div>}
        {!loading && filtered.length === 0 && <div className="empty">nothing here</div>}
        {!loading &&
          filtered.map((ride) => (
            <div className="ride-item" key={ride._id}>
              <div className="info">
                <strong>
                  {ride.pickupLocation} → {ride.dropLocation}
                </strong>
                <span>{formatDate(ride.createdAt)}</span>
              </div>
              <span className={"badge badge-" + ride.status}>
                {(ride.status as RideStatus).replace("_", " ")}
              </span>
              <span style={{ fontWeight: 700 }}>{formatMoney(ride.fare)}</span>
              <button className="btn btn-gray btn-sm" onClick={() => openDetail(ride._id)}>
                view
              </button>
            </div>
          ))}
      </div>
    </div>
  );
}