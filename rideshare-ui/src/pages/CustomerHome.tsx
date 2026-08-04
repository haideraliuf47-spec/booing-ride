import { useEffect, useState } from "react";
import { createRide, getMyRides } from "../api/client";
import { formatDate, formatMoney } from "../utils";
import type { RideItem } from "../types";

type Props = {
  goHistory: () => void;
  goDetail: (id: string) => void;
  showMsg: (m: string, ok?: boolean) => void;
};

export default function CustomerHome({ goHistory, goDetail, showMsg }: Props) {
  const [list, setList] = useState<RideItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [pickup, setPickup] = useState("");
  const [drop, setDrop] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    getMyRides()
      .then((data) => {
        if (Array.isArray(data)) setList(data);
        else if (data && data.data) setList(data.data);
      })
      .catch((e) => showMsg(e.message, false))
      .finally(() => setIsLoading(false));
  }, []);

  const total = list.length;
  let completed = 0;
  let spent = 0;
  let active = 0;
  for (let i = 0; i < list.length; i++) {
    if (list[i].status === "COMPLETED") {
      completed++;
      spent += list[i].fare || 0;
    }
    if (list[i].status === "IN_PROGRESS" || list[i].status === "ACCEPTED") {
      active++;
    }
  }

  async function bookRide() {
    if (!pickup.trim() || !drop.trim()) {
      showMsg("enter both locations", false);
      return;
    }
    setSending(true);
    try {
      const ride = await createRide(pickup.trim(), drop.trim());
      setList([ride, ...list]);
      setPickup("");
      setDrop("");
      showMsg("ride requested!", true);
      goDetail(ride._id);
    } catch (e: any) {
      showMsg(e.message, false);
    }
    setSending(false);
  }

  return (
    <div>
      <h1>Dashboard</h1>
      <div className="cards">
        <div className="card">
          <div className="lbl">Total Rides</div>
          <div className="val">{total}</div>
        </div>
        <div className="card">
          <div className="lbl">Completed</div>
          <div className="val">{completed}</div>
        </div>
        <div className="card">
          <div className="lbl">Active</div>
          <div className="val">{active}</div>
        </div>
        <div className="card">
          <div className="lbl">Spent</div>
          <div className="val">{formatMoney(spent)}</div>
        </div>
      </div>

      <div className="two-col">
        <div className="panel">
          <h3>Book a Ride</h3>
          <div className="form-group">
            <label>Pickup</label>
            <input
              value={pickup}
              onChange={(e) => setPickup(e.target.value)}
              placeholder="pickup location"
            />
          </div>
          <div className="form-group">
            <label>Drop</label>
            <input
              value={drop}
              onChange={(e) => setDrop(e.target.value)}
              placeholder="drop location"
            />
          </div>
          <button
            className="btn btn-blue"
            onClick={bookRide}
            disabled={sending}
            style={{ width: "100%" }}
          >
            {sending ? "requesting..." : "Find Ride"}
          </button>
        </div>

        <div className="panel">
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
            <h3 style={{ margin: 0 }}>Recent</h3>
            <button className="btn btn-gray btn-sm" onClick={goHistory}>
              view all
            </button>
          </div>
          {isLoading ? (
            <div className="loading">loading...</div>
          ) : list.length === 0 ? (
            <div className="empty">no rides yet</div>
          ) : (
            list.slice(0, 4).map((r) => (
              <div
                className="ride-item"
                key={r._id}
                onClick={() => goDetail(r._id)}
                style={{ cursor: "pointer" }}
              >
                <div className="info">
                  <strong>
                    {r.pickupLocation} → {r.dropLocation}
                  </strong>
                  <span>{formatDate(r.createdAt)}</span>
                </div>
                <span className={"badge badge-" + r.status}>
                  {r.status.replace("_", " ")}
                </span>
                <span style={{ fontWeight: 700, fontSize: 13 }}>
                  {formatMoney(r.fare)}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}