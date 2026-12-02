import { Route, Routes } from 'react-router-dom';
import Home from '../pages/Home/Home.jsx';
import Login from '../pages/Auth/Login.jsx';
import Register from '../pages/Auth/Register.jsx';
import ClientDashboard from '../pages/Client/ClientDashboard.jsx';
import MyBookings from '../pages/Client/MyBookings.jsx';
import PaymentHistory from '../pages/Client/PaymentHistory.jsx';
import FreelancerDashboard from '../pages/Freelancer/FreelancerDashboard.jsx';
import MyServices from '../pages/Freelancer/MyServices.jsx';
import ManageBookings from '../pages/Freelancer/ManageBookings.jsx';
import Earnings from '../pages/Freelancer/Earnings.jsx';
import NotFound from '../pages/Errors/NotFound.jsx';

export default function AppRoutes() {
 return (
 <Routes>
 <Route path="/" element={<Home />} />
 <Route path="/login" element={<Login />} />
 <Route path="/register" element={<Register />} />
 <Route path="/client" element={<ClientDashboard />} />
 <Route path="/client/bookings" element={<MyBookings />} />
 <Route path="/client/payments" element={<PaymentHistory />} />
 <Route path="/freelancer" element={<FreelancerDashboard />} />
 <Route path="/freelancer/services" element={<MyServices />} />
 <Route path="/freelancer/bookings" element={<ManageBookings />} />
 <Route path="/freelancer/earnings" element={<Earnings />} />
 <Route path="*" element={<NotFound />} />
 </Routes>
 );
}
