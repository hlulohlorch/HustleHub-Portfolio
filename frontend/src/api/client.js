const TOKEN_KEY = "hustlehub_token";

export const getToken = () => sessionStorage.getItem(TOKEN_KEY);
export const setToken = (token) => sessionStorage.setItem(TOKEN_KEY, token);
export const clearToken = () => sessionStorage.removeItem(TOKEN_KEY);

export async function api(path, { method = "GET", body } = {}) {
 const headers = {};
 const token = getToken();

 if (token) headers.Authorization = `Bearer ${token}`;
 if (body) headers["Content-Type"] = "application/json";

 const response = await fetch(`/api${path}`, {
 method,
 headers,
 body: body ? JSON.stringify(body) : undefined,
 });

 const data = await response.json().catch(() => ({}));

 // a rejected token means the session has expired, so tell the app to log out
 if (response.status === 401 && token) {
 clearToken();
 window.dispatchEvent(new Event("auth:expired"));
 }

 if (!response.ok) {
 const error = new Error(data.message || "Something went wrong.");
 error.status = response.status;
 error.details = data.errors;
 throw error;
 }

 return data;
}

export const errorMessage = (err) => {
 if (err.details && err.details.length) {
 return err.details.map((d) => d.msg || d.message).join(" ");
 }
 return err.message;
};