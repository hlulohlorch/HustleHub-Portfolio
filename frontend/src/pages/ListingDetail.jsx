import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api, errorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { rand } from "../utils/format";
import { card, input, btnPrimary, tag, errorText, fieldLabel } from "../utils/styles";

const ListingDetail = () => {
 const { id } = useParams();
 const { user } = useAuth();
 const navigate = useNavigate();

 const [listing, setListing] = useState(null);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState("");

 const [bookingDate, setBookingDate] = useState("");
 const [notes, setNotes] = useState("");
 const [bookingError, setBookingError] = useState("");
 const [submitting, setSubmitting] = useState(false);

 useEffect(() => {
 const loadListing = async () => {
 try {
 setListing(await api(`/listings/${id}`));
 } catch (err) {
 setError(errorMessage(err));
 } finally {
 setLoading(false);
 }
 };
 loadListing();
 }, [id]);

 const handleBook = async (e) => {
 e.preventDefault();
 setBookingError("");
 setSubmitting(true);
 try {
 await api("/bookings", {
 method: "POST",
 body: {
 listingId: listing._id,
 bookingDate: new Date(bookingDate).toISOString(),
 notes,
 },
 });
 navigate("/bookings");
 } catch (err) {
 setBookingError(errorMessage(err));
 } finally {
 setSubmitting(false);
 }
 };

 return (
 <div className="mx-auto max-w-2xl p-4">
 <Link to="/" className="text-sm text-forest-500 underline">← Back to listings</Link>

 {loading && <p className="mt-4">Loading...</p>}
 {error && <p className={`${errorText} mt-4`}>{error}</p>}

        {listing && (
        <>
        <div className={`${card} mt-4`}>
        <span className={tag}>{listing.category}</span>
        <h1 className="mt-2 text-2xl font-bold">{listing.title}</h1>
        <p className="text-sm text-forest-500">by {listing.freelancer?.fullName}</p>
        <p className="mt-4 whitespace-pre-line">{listing.description}</p>
        <p className="mt-4 text-xl font-bold">{rand.format(listing.price)}</p>
        </div>

        <div className={`${card} mt-4`}>
        {!user && (
        <p>
        <Link to="/login" className="underline">Log in</Link> to book this service.
        </p>
        )}

        {user && user.role === "Client" && (
        <form onSubmit={handleBook} className="space-y-3">
        <h2 className="text-lg font-semibold">Request a booking</h2>
        <div>
        <label htmlFor="bookingDate" className={fieldLabel}>Date and time</label>
        <input
        id="bookingDate"
        type="datetime-local"
        required
        value={bookingDate}
        onChange={(e) => setBookingDate(e.target.value)}
        className={input}
        />
        </div>
        <div>
        <label htmlFor="notes" className={fieldLabel}>Notes (optional)</label>
        <textarea
        id="notes"
        rows={3}
        maxLength={500}
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        className={input}
        />
        </div>
    {bookingError && <p className={errorText}>{bookingError}</p>}
    <button type="submit" disabled={submitting} className={btnPrimary}>
    {submitting ? "Sending..." : "Request booking"}
    </button>
    </form>
    )}

    {user && user.role !== "Client" && (
    <p className="text-forest-500">Only clients can book services.</p>
    )}
    </div>
    </>
    )}
 </div>
 );

};
export default ListingDetail;