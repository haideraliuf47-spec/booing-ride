import { useEffect, useRef, useState } from "react";
import { acceptRide, completeRide, getAvailableRides, startRide } from "../api/client";
import { formatDate, formatMoney } from "../utils";
import { getSocket } from "../socket";
import type { RideItem } from "../types";

type Props = {
  showMsg: (m: string, ok?: boolean) => void;
};

export default function Available({ showMsg }: Props) {
  const [list, setList] = useState<RideItem[]>([]);
  const [workingOn, setWorkingOn] = useState("");
  const [myRide, setMyRide] = useState("");
  const [stage, setStage] = useState(0);
  const watchRef = useRef<number | null>(null);

  function fetchList() {
    getAvailableRides()
      .then((data) => {
        setList(Array.isArray(data) ? data : data?.data ?? []);
      })
      .catch((err) => {
        showMsg(err.message || "failed to load", false);
      });
  }

  useEffect(() => {
    fetchList();
    const s = getSocket();
    if (!s) return;

    const addRide = (ride: RideItem) => {
      setList((prev) => [ride, ...prev]);
    };
    const removeRide = (payload: { rideId: string }) => {
      setList((prev) => prev.filter((item) => item._id !== payload.rideId));
    };

    s.on("ride:new", addRide);
    s.on("ride:removed", removeRide);

    return () => {
      s.off("ride:new", addRide);
      s.off("ride:removed", removeRide);
    };
  }, []);

  useEffect(() => {
    const s = getSocket();
    if (!s || stage === 0 || !myRide) {
      if (watchRef.current != null) {
        navigator.geolocation.clearWatch(watchRef.current);
        watchRef.current = null;
      }
      return;
    }

    if (!navigator.geolocation) return;

    s.emit("ride:join", { rideId: myRide });

    watchRef.current = navigator.geolocation.watchPosition(
      (p) => {
        s.emit("driver:location", {
          rideId: myRide,
          lat: p.coords.latitude,
          lng: p.coords.longitude,
        });
      },
      () => {},
      { enableHighAccuracy: true, maximumAge: 5000 }
    );

    return () => {
      if (watchRef.current != null) navigator.geolocation.clearWatch(watchRef.current);
    };
  }, [stage, myRide]);

  async function takeRide(id: string) {
    setWorkingOn(id);
    try {
      await acceptRide(id);
      setMyRide(id);
      setStage(1);
      showMsg("accepted", true);
      fetchList();
    } catch (err: any) {
      showMsg(err?.message || "could not accept", false);
    }
    setWorkingOn("");
  }

  async function beginRide() {
    setWorkingOn(myRide);
    try {
      await startRide(myRide);
      setStage(2);
      showMsg("started", true);
    } catch (err: any) {
      showMsg(err?.message || "start failed", false);
    }
    setWorkingOn("");
  }

  async function endRide() {
    setWorkingOn(myRide);
    try {
      await completeRide(myRide);
      showMsg("done", true);
      setStage(0);
      setMyRide("");
      fetchList();
    } catch (err: any) {
      showMsg(err?.message || "complete failed", false);
    }
    setWorkingOn("");
  }

  return (
    <div>
      <h1>Available Rides</h1>

      {myRide ? (
        <div className="panel" style={{ marginBottom: 16, borderLeft: "4px solid #2563eb" }}>
          <h3>Active Ride</h3>
          <p style={{ fontSize: 13, color: "#64748b" }}>
            {stage === 1 ? "Accepted — head to pickup" : "In progress — heading to drop-off"}
          </p>
          {stage === 1 && (
            <button
              className="btn btn-blue"
              onClick={beginRide}
              disabled={workingOn === myRide}
            >
              Start Ride
            </button>
          )}
          {stage === 2 && (
            <button
              className="btn btn-blue"
              onClick={endRide}
              disabled={workingOn === myRide}
            >
              Complete Ride
            </button>
          )}
        </div>
      ) : null}

      <div className="panel">
        {list.length === 0 ? <div className="empty">no rides available</div> : null}
        {list.map((r) => (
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
              disabled={!!myRide || workingOn === r._id}
              onClick={() => takeRide(r._id)}
            >
              {workingOn === r._id ? "..." : "Accept"}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}