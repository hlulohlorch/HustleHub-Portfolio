import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../api/client";
import { card, input, btnPrimary, fieldLabel, errorText } from "../utils/styles";
const Login = () => {
 const { login } = useAuth();
 const navigate = useNavigate();

 const [email, setEmail] = useState("");
 const [password, setPassword] = useState("");
 const [error, setError] = useState("");
 const [submitting, setSubmitting] = useState(false);

 const handleSubmit = async (e) => {
 e.preventDefault();
 setError("");
 setSubmitting(true);
 try {
const loggedIn = await login(email, password);
navigate(loggedIn.role === "Freelancer" ? "/my-listings" : "/");
 } catch (err) {
 setError(errorMessage(err));
 } finally {
 setSubmitting(false);
 }
};
 
 return (
 <div className="mx-auto mt-10 max-w-sm p-4">
    <div className={card}>
    <h1 className="mb-4 text-2xl font-bold">Log in</h1>
    <form onSubmit={handleSubmit} className="space-y-3">
    <div>
    <label htmlFor="email" className={fieldLabel}>Email</label>
    <input
    id="email"
    type="email"
    required
    autoComplete="email"
 value={email}
 onChange={(e) => setEmail(e.target.value)}
 className={input}
 />
 </div>
        <div>
        <label htmlFor="password" className={fieldLabel}>Password</label>
        <input
        id="password"
        type="password"
        required
        autoComplete="current-password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className={input}
        />
 </div>
        {error && <p className={errorText}>{error}</p>}
        <button type="submit" disabled={submitting} className={`${btnPrimary} w-full`}>
        {submitting ? "Logging in..." : "Log in"}
        </button>
        </form>
        <p className="mt-4 text-sm text-forest-500">
        No account? <Link to="/register" className="underline">Sign up</Link>
        </p>
        </div>
        </div>
        );
    
};
export default Login;

