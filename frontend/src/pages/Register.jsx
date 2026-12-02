import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { errorMessage } from "../api/client";
import { card, input, btnPrimary, fieldLabel, errorText } from "../utils/styles";

const Register = () => {
 const { register } = useAuth();
 const navigate = useNavigate();

 const [fullName, setFullName] = useState("");
 const [email, setEmail] = useState("");
 const [password, setPassword] = useState("");
 const [role, setRole] = useState("Client");
 const [error, setError] = useState("");
 const [submitting, setSubmitting] = useState(false);

 const handleSubmit = async (e) => {
 e.preventDefault();
 setError("");
 setSubmitting(true);
 try {
 await register(fullName, email, password, role);
 navigate("/login");
 } catch (err) {
 setError(errorMessage(err));
 } finally {
 setSubmitting(false);
 }
 };
 return (
 <div className="mx-auto mt-10 max-w-sm p-4">
    <div className={card}>
    <h1 className="mb-4 text-2xl font-bold">Create an account</h1>
    <form onSubmit={handleSubmit} className="space-y-3">
        <div>
        <label htmlFor="fullName" className={fieldLabel}>Full name</label>
        <input
        id="fullName"
    required
    autoComplete="name"
    value={fullName}
    onChange={(e) => setFullName(e.target.value)}
    className={input}
    />
    </div>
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
    autoComplete="new-password"
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    className={input}
    />
    </div>
    <div>
    <label htmlFor="role" className={fieldLabel}>I want to</label>
    <select id="role" value={role} onChange={(e) => setRole(e.target.value)} className={input}>
    <option value="Client">Hire freelancers (Client)</option>
    <option value="Freelancer">Offer my services (Freelancer)</option>
    </select>
    </div>
    {error && <p className={errorText}>{error}</p>}
    <button type="submit" disabled={submitting} className={`${btnPrimary} w-full`}>
    {submitting ? "Creating account..." : "Sign up"}
    </button>
    </form>
    <p className="mt-4 text-sm text-forest-500">
    Already registered? <Link to="/login" className="underline">Log in</Link>
    </p>
    </div>
    </div>
 );
};

export default Register;