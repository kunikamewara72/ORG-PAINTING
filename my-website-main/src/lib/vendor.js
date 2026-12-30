const BACKEND_URL = process.env.REACT_APP_BACKEND_URL?.replace(/\/+$/, "");
const API = BACKEND_URL ? `${BACKEND_URL}/api` : null;

async function request(path, options = {}) {
  if (!API) throw new Error("Vendor applications are not configured yet. Please contact the studio.");
  const response = await fetch(`${API}${path}`, options);
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const failure = new Error(body.detail || "The request could not be completed.");
    failure.status = response.status;
    throw failure;
  }
  return body;
}

export const applyAsVendor = (application) => request("/vendor-applications", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ ...application, portfolio_url: application.portfolio_url?.trim() || null }),
});

export const adminLogin = (email, password) => request("/admin/login", {
  method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email, password }),
});

export const getVendorApplications = (token) => request("/admin/vendor-applications", {
  headers: { Authorization: `Bearer ${token}` },
});

export const setVendorApplicationStatus = (token, id, status) => request(`/admin/vendor-applications/${encodeURIComponent(id)}`, {
  method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ status }),
});
