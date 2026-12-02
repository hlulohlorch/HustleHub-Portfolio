import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { api, getToken, setToken, clearToken } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
 const [user, setUser] = useState(null);
 const [loading, setLoading] = useState(true);

const logout = useCallback(async () => {
  try {
    if (getToken()) {
      await api("/auth/logout", { method: "POST" });
    }
  } catch {
    // Always clear the local session, even if the server is unavailable.
  } finally {
    clearToken();
    setUser(null);
  }
}, []);

 // on page load: if a token exists, ask the server who it belongs to
 useEffect(() => {
 const restoreSession = async () => {
 if (!getToken()) {
 setLoading(false);
 return;
 }
 try {
 const me = await api("/auth/me");
 setUser({ id: me._id, fullName: me.fullName, email: me.email, role: me.role });
 } catch {
 clearToken();
 } finally {
 setLoading(false);
 }
 };
 restoreSession();
 }, []);

 // if the API ever rejects the token, log out
 useEffect(() => {
 window.addEventListener("auth:expired", logout);
 return () => window.removeEventListener("auth:expired", logout);
 }, [logout]);

 const login = async (email, password) => {
 const data = await api("/auth/login", { method: "POST", body: { email, password } });
 setToken(data.token);
 setUser(data.user);
 return data.user;
 };

 const register = async (fullName, email, password, role) => {
 await api("/auth/register", {
 method: "POST",
 body: { fullName, email, password, role },
 });
 };

 return (
 <AuthContext.Provider value={{ user, loading, login, register, logout }}>
 {children}
 </AuthContext.Provider>
 );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);