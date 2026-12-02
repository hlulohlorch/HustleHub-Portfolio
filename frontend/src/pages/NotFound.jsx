import { Link } from "react-router-dom";
import { btnPrimary } from "../utils/styles";

const NotFound = () => {
 return (
 <div className="mx-auto mt-10 max-w-md p-4 text-center">
 <h1 className="text-3xl font-bold">Page not found</h1>
 <p className="my-3 text-forest-500">The page you're looking for doesn't exist.</p>
 <Link to="/" className={btnPrimary}>Back to home</Link>
 </div>
 );
};

export default NotFound;