import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const LINKS = {
  Client: [
    { to: "/bookings", label: "My bookings" },
    { to: "/payments", label: "Payments" },
  ],
  Freelancer: [
    { to: "/my-listings", label: "My listings" },
    { to: "/bookings", label: "Bookings" },
    { to: "/income", label: "Income" },
  ],
};

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const roleLinks = user ? LINKS[user.role] || [] : [];

  const handleLogout = () => {
    logout();
    navigate("/login");
  };
 return (
 <nav className="bg-forest-800 text-cream-100">
 <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 p-4">
 <div className="flex flex-wrap items-center gap-5">
 <Link to="/" className="text-xl font-bold">HustleHub+</Link>
 <Link to="/" className="hover:underline">Browse</Link>
 {roleLinks.map((link) => (
 <Link key={link.to} to={link.to} className="hover:underline">
 {link.label}
 </Link>
 ))}
 </div>
 <div className="flex items-center gap-4">
 {user ? (
 <>
 <span className="text-sm">
 {user.fullName} <span className="opacity-70">({user.role})</span>
 </span>
 <button
 onClick={handleLogout}
 className="rounded bg-cream-100 px-3 py-1 text-forest-900 hover:bg-cream-200"
 >
 Log out
 </button>
 </>
 ) : (
 <>
 <Link to="/login" className="hover:underline">Log in</Link>
 <Link
 to="/register"
 className="rounded bg-cream-100 px-3 py-1 text-forest-900 hover:bg-cream-200"
 >
 Sign up
 </Link>
 </>
 )}
 </div>
 </div>
 </nav>
 );
};

export default Navbar;