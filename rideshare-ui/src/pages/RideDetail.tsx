import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Polyline } from "react-leaflet";
import { cancelRide, getRide } from "../api/client";
import { formatDate, formatMoney } from "../utils";
import { useToast } from "../ToastContext";
import { getSocket } from "../socket";
import type { RideItem, Coords } from "../types";

export default function RideDetail({ id, back }: { id: string; back: () => void }) {
  const { showMsg } = useToast();
  const [ride, setRide] = useState<RideItem | null>(null);
  const [fetching, setFetching] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [driverPos, setDriverPos] = useState<Coords | null>(null);

  useEffect(() => {
    setFetching(true);
    getRide(id)
      .then((r) => setRide(r))
      .catch((e) => {
        showMsg(e.message, false);
        back();
      })
      .finally(() => setFetching(false));
  }, [id]);

  useEffect(() => {
    const socket = getSocket();
    if (!socket || !ride) return;

    socket.emit("ride:join", { rideId: ride._id });

    const onLocation = (data: { rideId: string; lat: number; lng: number }) => {
      if (data.rideId === ride._id) setDriverPos({ lat: data.lat, lng: data.lng });
    };
    const onStatus = (updated: RideItem) => {
      if (updated._id === ride._id) setRide(updated);
    };
    socket.on("driver:location", onLocation);
    socket.on("ride:status", onStatus);

    return () => {
      socket.emit("ride:leave", { rideId: ride._id });
      socket.off("driver:location", onLocation);
      socket.off("ride:status", onStatus);
    };
  }, [ride?._id]);

  async function doCancel() {
    if (!ride) return;
    setCancelling(true);
    try {
      const updated = await cancelRide(ride._id);
      setRide(updated);
      showMsg("cancelled", true);
    } catch (e: any) {
      showMsg(e.message, false);
    }
    setCancelling(false);
  }

  if (fetching) return <div className="loading">loading ride...</div>;
  if (!ride) return null;

  const canCancel = ride.status === "REQUESTED" || ride.status === "ACCEPTED" || ride.status === "IN_PROGRESS";
  const center = ride.pickupCoords || ride.dropCoords || { lat: 24.8607, lng: 67.0011 };

  return (
    <div>
      <button className="btn btn-gray btn-sm" onClick={back} style={{ marginBottom: 12 }}>
        ← back
      </button>
      <h1>Ride Details</h1>
      <div className="two-col">
        <div className="panel">
          <MapContainer center={[center.lat, center.lng]} zoom={13} style={{ height: 300, borderRadius: 10 }}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="&copy; OpenStreetMap" />
            {ride.pickupCoords && <Marker position={[ride.pickupCoords.lat, ride.pickupCoords.lng]} />}
            {ride.dropCoords && <Marker position={[ride.dropCoords.lat, ride.dropCoords.lng]} />}
            {ride.pickupCoords && ride.dropCoords && (
              <Polyline positions={[[ride.pickupCoords.lat, ride.pickupCoords.lng], [ride.dropCoords.lat, ride.dropCoords.lng]]} />
            )}
            {driverPos && <Marker position={[driverPos.lat, driverPos.lng]} />}
          </MapContainer>
        </div>
        <div className="panel">
          <div style={{ fontSize: 14, lineHeight: 2 }}>
            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", paddingBottom: 8 }}>
              <span style={{ color: "#64748b" }}>ID</span>
              <strong>#{ride._id.slice(-6)}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", padding: "8px 0" }}>
              <span style={{ color: "#64748b" }}>Pickup</span>
              <strong>{ride.pickupLocation}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", padding: "8px 0" }}>
              <span style={{ color: "#64748b" }}>Drop</span>
              <strong>{ride.dropLocation}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", padding: "8px 0" }}>
              <span style={{ color: "#64748b" }}>Status</span>
              <span className={"badge badge-" + ride.status}>{ride.status.replace("_", " ")}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "1px solid #f1f5f9", padding: "8px 0" }}>
              <span style={{ color: "#64748b" }}>Fare</span>
              <strong>{formatMoney(ride.fare)}</strong>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 8 }}>
              <span style={{ color: "#64748b" }}>When</span>
              <strong>{formatDate(ride.createdAt)}</strong>
            </div>
          </div>
          {canCancel && (
            <button className="btn btn-red" style={{ width: "100%", marginTop: 18 }} onClick={doCancel} disabled={cancelling}>
              {cancelling ? "cancelling..." : "Cancel Ride"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}