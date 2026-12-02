import { useEffect, useState } from "react";
import { api, errorMessage } from "../api/client";
import { Link } from "react-router-dom";
import { rand } from "../utils/format";
import { card, input, btnPrimary, tag, errorText } from "../utils/styles";

const CATEGORIES = ["All", "Design", "Tutoring", "Photography", "Beauty", "Repairs", "Catering", "Other"];


const Home = () => {
 const [listings, setListings] = useState([]);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState("");
 const [category, setCategory] = useState("All");
 const [search, setSearch] = useState("");

 useEffect(() => {
 const loadListings = async () => {
 try {
 const data = await api("/listings");
 setListings(data);
 } catch (err) {
 setError(errorMessage(err));
 } finally {
 setLoading(false);
 }
 };
 loadListings();
 }, []);

 // filtering happens in the browser, on the list we already loaded
 const visible = listings.filter(
 (listing) =>
 (category === "All" || listing.category === category) &&
 listing.title.toLowerCase().includes(search.trim().toLowerCase())
 );

 return (
    <div className="mx-auto max-w-5xl p-4">
    <h1 className="text-3xl font-bold">Find a hustler</h1>
    <p className="mb-6 text-forest-500">Book trusted local freelancers for the services you need.</p>

    <div className="mb-6 flex flex-col gap-3 sm:flex-row">
    <input
        type="text"
        placeholder="Search services"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
    className={input}
 />
 <select
        value={category}
        onChange={(e) => setCategory(e.target.value)}
        className={`${input} sm:w-48`}
        >
        {CATEGORIES.map((c) => (
        <option key={c} value={c}>{c}</option>
        ))}
 </select>
 </div>

 {loading && <p>Loading listings...</p>}
        {error && <p className={errorText}>{error}</p>}
        {!loading && !error && visible.length === 0 && (
 <p className="text-forest-500">No listings found.</p>
 )}

 <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
 {visible.map((listing) => (
        <div key={listing._id} className={`${card} flex flex-col`}>
        <span className={`${tag} self-start`}>{listing.category}</span>
        <h2 className="mt-2 text-lg font-semibold">{listing.title}</h2>
        <p className="text-sm text-forest-500">by {listing.freelancer?.fullName}</p>
        <p className="mt-2 line-clamp-3 flex-1 text-sm">{listing.description}</p>
        <div className="mt-4 flex items-center justify-between">
        <span className="font-bold">{rand.format(listing.price)}</span>
        <Link to={`/listings/${listing._id}`} className={btnPrimary}>View details</Link>
 </div>
 </div>
    ))}
    </div>
    </div>
 );
};

export default Home;
