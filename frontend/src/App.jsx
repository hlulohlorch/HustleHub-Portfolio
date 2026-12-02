import { Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ListingDetail from "./pages/ListingDetail";
import MyListings from "./pages/MyListings";
import Bookings from "./pages/Bookings";
import Income from "./pages/Income";
import Payments from "./pages/Payments";
import NotFound from "./pages/NotFound";

const App = () => {
 return (
 <AuthProvider>
 <Navbar />
 <Routes>
 <Route path="/" element={<Home />} />
 <Route path="/listings/:id" element={<ListingDetail />} />
 <Route path="/login" element={<Login />} />
 <Route path="/register" element={<Register />} />

 {/* Freelancer-only pages */}
 <Route element={<ProtectedRoute roles={["Freelancer"]} />}>
 <Route path="/my-listings" element={<MyListings />} />
 <Route path="/income" element={<Income />} />
 </Route>

 {/* Client-only pages */}
 <Route element={<ProtectedRoute roles={["Client"]} />}>
 <Route path="/payments" element={<Payments />} />
 </Route>

 {/* Both roles */}
 <Route element={<ProtectedRoute roles={["Client", "Freelancer"]} />}>
 <Route path="/bookings" element={<Bookings />} />
 </Route>

 <Route path="*" element={<NotFound />} />
 </Routes>
 </AuthProvider>
 );
};

export default App;
//https://youtu.be/EOvfie65G_E?si=oCwsox4R_d5Kr-sc