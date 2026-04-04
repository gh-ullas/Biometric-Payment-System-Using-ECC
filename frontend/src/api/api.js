import axios from "axios";

export const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach JWT token to every request
apiClient.interceptors.request.use((config) => {
  const stored = localStorage.getItem("bpsecc-auth");
  if (stored) {
    try {
      const session = JSON.parse(stored);
      if (session && session.token) {
        config.headers.Authorization = `Bearer ${session.token}`;
      }
    } catch (e) {
      // ignore
    }
  }
  return config;
});

// ──────────────────────────────────────────────
// JWT Token Parser
// ──────────────────────────────────────────────
const parseToken = (token) => {
  if (!token) return { role: null, id: null };
  try {
    const base64Url = token.split(".")[1];
    const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split("")
        .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
        .join("")
    );
    const decoded = JSON.parse(jsonPayload);
    return { id: decoded.sub, role: decoded.role };
  } catch (e) {
    return { role: null, id: null };
  }
};

// ──────────────────────────────────────────────
// AUTHENTICATION
// ──────────────────────────────────────────────
export async function registerUser(data) {
  return apiClient.post("/auth/register", {
    name: data.name,
    phone: data.phone,
    password: data.password,
    role: "USER",
  });
}

export async function loginUser(data) {
  return apiClient.post("/auth/login", {
    phone: data.phone,
    password: data.password,
    role: "USER",
  });
}

export async function registerMerchant(data) {
  return apiClient.post("/auth/register", {
    name: data.name,
    phone: data.phone,
    password: data.password,
    role: "MERCHANT",
  });
}

export async function loginMerchant(data) {
  return apiClient.post("/auth/login", {
    phone: data.phone,
    password: data.password,
    role: "MERCHANT",
  });
}

export async function adminLogin(data) {
  return apiClient.post("/auth/login", {
    phone: data.username,
    password: data.password,
    role: "ADMIN",
  });
}

// ──────────────────────────────────────────────
// PROFILE
// ──────────────────────────────────────────────
export async function getUserProfile(token) {
  const { id } = parseToken(token);
  return apiClient.get(`/users/${id}`);
}

export async function getMerchantProfile(token) {
  const { id } = parseToken(token);
  return apiClient.get(`/merchants/${id}`);
}

export async function updateUserProfile(token, data) {
  const { id } = parseToken(token);
  return apiClient.put(`/users/${id}`, {
    name: data.name,
    phone: data.phone,
    email: data.email || "",
  });
}

export async function updateMerchantProfile(token, data) {
  const { id } = parseToken(token);
  return apiClient.put(`/merchants/${id}`, {
    name: data.name,
    phone: data.phone,
    email: data.email || "",
  });
}

export async function changePassword(token, currentPassword, nextPassword) {
  const { role, id } = parseToken(token);
  const endpoint =
    role === "MERCHANT" ? `/merchants/${id}/password` : `/users/${id}/password`;
  return apiClient.put(endpoint, {
    currentPassword,
    newPassword: nextPassword,
  });
}

// ──────────────────────────────────────────────
// DEVICE TASK QUEUE (Real ESP32 integration)
// ──────────────────────────────────────────────
export async function createEnrollTask(phone) {
  return apiClient.post("/device/enroll", { phone });
}

export async function createPaymentTask(phone, merchantId, amount) {
  return apiClient.post("/device/payment", { phone, merchantId, amount });
}

export async function getDeviceTaskStatus(taskId) {
  return apiClient.get(`/device/task/status/${taskId}`);
}

// ──────────────────────────────────────────────
// WALLET (Razorpay)
// ──────────────────────────────────────────────
export async function createRazorpayOrder(userId, amount) {
  return apiClient.post("/payment/create-order", { userId, amount });
}

export async function verifyRazorpayPayment(data) {
  return apiClient.post("/payment/verify", data);
}

// ──────────────────────────────────────────────
// WITHDRAW
// ──────────────────────────────────────────────
export async function withdrawMoney(amount, token) {
  const { role, id } = parseToken(token);
  return apiClient.post("/withdraw/request", {
    accountId: id,
    accountType: role,
    amount: Number(amount),
  });
}

export async function getWithdrawRequests() {
  return apiClient.get("/admin/withdraw-requests");
}

export async function approveWithdraw(requestId) {
  return apiClient.put(`/admin/withdraw/${requestId}`, { status: "APPROVED" });
}

export async function rejectWithdraw(requestId) {
  return apiClient.put(`/admin/withdraw/${requestId}`, { status: "REJECTED" });
}

// ──────────────────────────────────────────────
// TRANSACTIONS
// ──────────────────────────────────────────────
export async function getUserTransactions(userId) {
  return apiClient.get(`/transactions/user/${userId}`);
}

export async function getMerchantTransactions(merchantId) {
  return apiClient.get(`/transactions/merchant/${merchantId}`);
}

export async function getAllTransactions() {
  return apiClient.get("/admin/transactions");
}

// ──────────────────────────────────────────────
// ADMIN
// ──────────────────────────────────────────────
export async function getAllUsers() {
  return apiClient.get("/admin/users");
}

export async function deleteUser(userId) {
  return apiClient.delete(`/admin/users/${userId}`);
}

export async function getAllMerchants() {
  return apiClient.get("/admin/merchants");
}

export async function deleteMerchant(merchantId) {
  return apiClient.delete(`/admin/merchants/${merchantId}`);
}
