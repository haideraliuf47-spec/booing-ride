import { useEffect, useState } from "react";
import { getEarnings } from "../api/client";
import { formatMoney } from "../utils";
import { useToast } from "../ToastContext";
import type { EarningsData } from "../types";

export default function Earnings() {
  const { showMsg } = useToast();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getEarnings()
      .then(setData)
      .catch((e) => showMsg(e.message, false))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="loading">loading earnings...</div>;

  const avg =
    data && data.completedRides > 0
      ? data.totalEarnings / data.completedRides
      : 0;

  const bars = [30, 55, 40, 70, 50, 85, 60];

  return (
    <div>
      <h1>Earnings</h1>
      <div className="cards">
        <div className="card">
          <div className="lbl">Total</div>
          <div className="val">{formatMoney(data?.totalEarnings || 0)}</div>
        </div>
        <div className="card">
          <div className="lbl">Rides done</div>
          <div className="val">{data?.completedRides || 0}</div>
        </div>
        <div className="card">
          <div className="lbl">Avg / ride</div>
          <div className="val">{formatMoney(avg)}</div>
        </div>
      </div>
      <div className="panel">
        <h3>This week (demo chart)</h3>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 8, height: 120, marginTop: 10 }}>
          {bars.map((h, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: h + "%",
                background: i === 5 ? "#2563eb" : "#bfdbfe",
                borderRadius: "4px 4px 0 0",
              }}
            />
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "#94a3b8", marginTop: 6 }}>
          <span>Mon</span>
          <span>Tue</span>
          <span>Wed</span>
          <span>Thu</span>
          <span>Fri</span>
          <span>Sat</span>
          <span>Sun</span>
        </div>
      </div>
    </div>
  );
}
