import { useEffect, useState } from "react";
import { api, errorMessage } from "../api/client";
import { rand } from "../utils/format";
import { card, input, btnPrimary, btnSecondary, btnDanger, tag, errorText, fieldLabel } from "../utils/styles";

const CATEGORIES = ["Design", "Tutoring", "Photography", "Beauty", "Repairs", "Catering", "Other"];
const EMPTY_FORM = { title: "", description: "", category: "Design", price: "" };

const MyListings = () => {
 const [listings, setListings] = useState([]);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState("");

 const [form, setForm] = useState(EMPTY_FORM);
 const [editingId, setEditingId] = useState(null);
 const [formError, setFormError] = useState("");
 const [saving, setSaving] = useState(false);
 const [refreshKey, setRefreshKey] = useState(0);

 // the loader lives inside the effect; changing refreshKey runs it again
 useEffect(() => {
 const loadListings = async () => {
 try {
 setListings(await api("/listings/mine"));
 } catch (err) {
 setError(errorMessage(err));
 } finally {
 setLoading(false);
 }
 };
 loadListings();
 }, [refreshKey]);

 const reload = () => setRefreshKey((k) => k + 1);

 // returns a change handler for one form field
 const updateField = (field) => (e) => setForm({ ...form, [field]: e.target.value });

 const cancelEdit = () => {
 setEditingId(null);
 setForm(EMPTY_FORM);
 setFormError("");
 };

 const startEdit = (listing) => {
 setEditingId(listing._id);
 setForm({
 title: listing.title,
 description: listing.description,
 category: listing.category,
 price: String(listing.price),
 });
 setFormError("");
 window.scrollTo({ top: 0, behavior: "smooth" });
 };

 const handleSubmit = async (e) => {
 e.preventDefault();
 setFormError("");
 setSaving(true);
 try {
 // only the four allowed fields are sent; the API rejects anything else
 const body = {
 title: form.title,
 description: form.description,
 category: form.category,
 price: Number(form.price),
 };

 if (editingId) {
 await api(`/listings/${editingId}`, { method: "PUT", body });
 } else {
 await api("/listings", { method: "POST", body });
 }

 cancelEdit();
 reload();
 } catch (err) {
 setFormError(errorMessage(err));
 } finally {
 setSaving(false);
 }
 };

 const toggleActive = async (listing) => {
 setError("");
 try {
 await api(`/listings/${listing._id}`, {
 method: "PUT",
 body: { isActive: !listing.isActive },
 });
 reload();
 } catch (err) {
 setError(errorMessage(err));
 }
 };

 const handleDelete = async (listing) => {
 if (!window.confirm(`Delete "${listing.title}"? This cannot be undone.`)) return;
 setError("");
 try {
 await api(`/listings/${listing._id}`, { method: "DELETE" });
 reload();
 } catch (err) {
 setError(errorMessage(err));
 }
 };

 return (
 <div className="mx-auto max-w-5xl p-4">
 <h1 className="mb-4 text-3xl font-bold">My listings</h1>

 <form onSubmit={handleSubmit} className={`${card} mb-8 space-y-3`}>
 <h2 className="text-lg font-semibold">{editingId ? "Edit listing" : "New listing"}</h2>
 <div>
 <label htmlFor="title" className={fieldLabel}>Title</label>
 <input
 id="title"
 required
 value={form.title}
 onChange={updateField("title")}
 className={input}
 />
 </div>
 <div>
 <label htmlFor="description" className={fieldLabel}>Description</label>
 <textarea
 id="description"
 required
 rows={4}
 value={form.description}
 onChange={updateField("description")}
 className={input}
 />
 </div>
 <div className="grid gap-3 sm:grid-cols-2">
 <div>
 <label htmlFor="category" className={fieldLabel}>Category</label>
 <select
 id="category"
 value={form.category}
 onChange={updateField("category")}
 className={input}
 >
 {CATEGORIES.map((c) => (
 <option key={c} value={c}>{c}</option>
 ))}
 </select>
 </div>
 <div>
 <label htmlFor="price" className={fieldLabel}>Price (R)</label>
 <input
 id="price"
 type="number"
 required
 min="0"
 step="0.01"
 value={form.price}
 onChange={updateField("price")}
 className={input}
 />
 </div>
 </div>
 {formError && <p className={errorText}>{formError}</p>}
 <div className="flex gap-2">
 <button type="submit" disabled={saving} className={btnPrimary}>
 {saving ? "Saving..." : editingId ? "Save changes" : "Create listing"}
 </button>
 {editingId && (
 <button type="button" onClick={cancelEdit} className={btnSecondary}>Cancel</button>
 )}
 </div>
 </form>

 {loading && <p>Loading...</p>}
 {error && <p className={errorText}>{error}</p>}
 {!loading && listings.length === 0 && (
 <p className="text-forest-500">You haven't created any listings yet.</p>
 )}

 <div className="grid gap-4 md:grid-cols-2">
 {listings.map((listing) => (
 <div key={listing._id} className={card}>
 <div className="flex items-center justify-between">
 <span className={tag}>{listing.category}</span>
 <span
 className={`rounded-full px-2 py-0.5 text-xs ${
 listing.isActive ? "bg-forest-800 text-cream-50" : "bg-cream-300 text-forest-900"
 }`}
 >
 {listing.isActive ? "Active" : "Paused"}
 </span>
 </div>
 <h2 className="mt-2 text-lg font-semibold">{listing.title}</h2>
 <p className="font-bold">{rand.format(listing.price)}</p>
 <div className="mt-3 flex flex-wrap gap-2">
 <button onClick={() => startEdit(listing)} className={btnSecondary}>Edit</button>
 <button onClick={() => toggleActive(listing)} className={btnSecondary}>
 {listing.isActive ? "Pause" : "Activate"}
 </button>
 <button onClick={() => handleDelete(listing)} className={btnDanger}>Delete</button>
 </div>
 </div>
 ))}
 </div>
 </div>
 );
};

export default MyListings;