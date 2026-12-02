import { useEffect, useState } from "react";
import { api, errorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { rand, formatDateTime, STATUS_STYLES } from "../utils/format";
import { card, btnPrimary, btnSecondary, errorText } from "../utils/styles";

// which buttons each role sees for each status (mirrors the backend state machine)
const ACTIONS = {
 Freelancer: {
 requested: [
 { action: "accept", label: "Accept", primary: true },
 { action: "decline", label: "Decline", primary: false },
 ],
 accepted: [{ action: "deliver", label: "Mark as delivered", primary: true }],
 },
 Client: {
 requested: [{ action: "cancel", label: "Cancel request", primary: false }],
 delivered: [{ action: "confirm", label: "Confirm delivery", primary: true }],
 },
};

const Bookings = () => {
 const { user } = useAuth();

 const [bookings, setBookings] = useState([]);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState("");
 const [busyId, setBusyId] = useState(null);
 const [refreshKey, setRefreshKey] = useState(0);

 useEffect(() => {
 const loadBookings = async () => {
 try {
 setBookings(await api("/bookings"));
 } catch (err) {
 setError(errorMessage(err));
 } finally {
 setLoading(false);
 }
 };
 loadBookings();
 }, [refreshKey]);

 const reload = () => setRefreshKey((k) => k + 1);

 const handleAction = async (booking, action) => {
 if (
 action === "confirm" &&
 !window.confirm("Confirm the work was delivered? This records the payment and cannot be undone.")
 ) {
 return;
 }

 setBusyId(booking._id);
 setError("");
 try {
 await api(`/bookings/${booking._id}/${action}`, { method: "PATCH" });
 reload();
 } catch (err) {
 setError(errorMessage(err));
 } finally {
 setBusyId(null);
 }
 };

 // the person on the other side of the booking
 const otherParty = (booking) =>
 user.role === "Client" ? booking.freelancer?.fullName : booking.client?.fullName;

 return (
 <div className="mx-auto max-w-5xl p-4">
 <h1 className="mb-4 text-3xl font-bold">
 {user.role === "Client" ? "My bookings" : "Bookings"}
 </h1>

 {loading && <p>Loading...</p>}
 {error && <p className={errorText}>{error}</p>}
 {!loading && bookings.length === 0 && <p className="text-forest-500">No bookings yet.</p>}

 <div className="space-y-4">
 {bookings.map((booking) => (
 <div key={booking._id} className={card}>
 <div className="flex flex-wrap items-start justify-between gap-2">
 <h2 className="text-lg font-semibold">
 {booking.listing?.title || "Listing removed"}
 </h2>
 <span
 className={`rounded-full px-3 py-0.5 text-xs font-medium capitalize ${STATUS_STYLES[booking.status]}`}
 >
 {booking.status}
 </span>
 </div>
 <p className="text-sm text-forest-500">
 {user.role === "Client" ? "Freelancer" : "Client"}: {otherParty(booking)}
 </p>
 <p className="mt-2 text-sm">
 {formatDateTime(booking.bookingDate)} ·{" "}
 <span className="font-semibold">{rand.format(booking.priceAtBooking)}</span>
 </p>
 {booking.notes && <p className="mt-2 text-sm italic">Note: {booking.notes}</p>}
 <div className="mt-3 flex flex-wrap gap-2">
 {(ACTIONS[user.role][booking.status] || []).map((item) => (
 <button
 key={item.action}
 onClick={() => handleAction(booking, item.action)}
 disabled={busyId === booking._id}
 className={item.primary ? btnPrimary : btnSecondary}
 >
 {item.label}
 </button>
 ))}
 </div>
 </div>
 ))}
 </div>
 </div>
 );
};

export default Bookings;