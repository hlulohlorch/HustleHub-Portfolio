import { useEffect, useState } from "react";
import { api, errorMessage } from "../api/client";
import { rand, formatDate } from "../utils/format";
import { card, errorText, th, td } from "../utils/styles";

const Payments = () => {
 const [transactions, setTransactions] = useState([]);
 const [loading, setLoading] = useState(true);
 const [error, setError] = useState("");

 useEffect(() => {
 const loadPayments = async () => {
 try {
 setTransactions(await api("/transactions"));
 } catch (err) {
 setError(errorMessage(err));
 } finally {
 setLoading(false);
 }
 };
 loadPayments();
 }, []);

 const totalPaid = transactions.reduce((sum, t) => sum + t.amount, 0);

 return (
 <div className="mx-auto max-w-5xl p-4">
 <h1 className="mb-4 text-3xl font-bold">Payments</h1>

 {loading && <p>Loading...</p>}
 {error && <p className={errorText}>{error}</p>}

 {!loading && !error && (
 <>
 <div className={`${card} mb-6 max-w-xs`}>
 <p className="text-sm text-forest-500">Total paid</p>
 <p className="text-xl font-bold">{rand.format(totalPaid)}</p>
 </div>

 <div className={`${card} overflow-x-auto`}>
 {transactions.length === 0 ? (
 <p className="text-sm text-forest-500">No payments yet.</p>
 ) : (
 <table className="w-full text-left text-sm">
 <thead>
 <tr>
 <th className={th}>Date</th>
 <th className={th}>Freelancer</th>
 <th className={th}>Amount</th>
 </tr>
 </thead>
 <tbody>
 {transactions.map((t) => (
 <tr key={t._id}>
 <td className={td}>{formatDate(t.recordedAt)}</td>
 <td className={td}>{t.freelancer?.fullName}</td>
 <td className={td}>{rand.format(t.amount)}</td>
 </tr>
 ))}
 </tbody>
 </table>
 )}
 </div>
 </>
 )}
 </div>
 );
};

export default Payments;