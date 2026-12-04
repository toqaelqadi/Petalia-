// Client for the Petalia Express/MongoDB backend. Every reply is
// { success, message, data }. In development Vite proxies /api to the backend.
const API_BASE = import.meta.env.VITE_API_URL ?? '';

// The access token lives in memory only. The backend keeps a 7-day httpOnly
// refresh cookie, which restores the session after a page reload.
let accessToken = null;
let refreshPromise = null;
let onUnauthorized = () => {};

export const setUnauthorizedHandler = (handler) => {
  onUnauthorized = handler;
};

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

async function send(path, { method = 'GET', body, token } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response;
  try {
    response = await fetch(`${API_BASE}/api${path}`, {
      method,
      headers,
      credentials: 'include',
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check your connection and try again.', 0);
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    // Non-JSON reply; the generic message below is used.
  }

  if (!response.ok) {
    throw new ApiError(payload?.message ?? 'Something went wrong. Please try again.', response.status);
  }
  return payload ?? {};
}

// One refresh at a time, even if several requests hit a 401 together.
function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = send('/auth/refresh-token', { method: 'POST' })
      .then((payload) => {
        accessToken = payload.data.accessToken;
        return accessToken;
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}

// Protected request: sends the Bearer token, refreshes once on 401, and
// signs the user out if the session cannot be recovered.
async function authorized(path, options) {
  try {
    return await send(path, { ...options, token: accessToken });
  } catch (error) {
    if (error.status !== 401) throw error;
    try {
      const token = await refreshAccessToken();
      return await send(path, { ...options, token });
    } catch (retryError) {
      if (retryError.status === 401) {
        accessToken = null;
        onUnauthorized();
      }
      throw retryError;
    }
  }
}

const json = (method, body) => ({ method, body });

export const authApi = {
  async login(email, password) {
    const payload = await send('/auth/login', json('POST', { email, password }));
    accessToken = payload.data.accessToken;
    return payload.data.admin;
  },
  // Resolves with the admin, or rejects with a 401 when there is no valid session.
  async restoreSession() {
    await refreshAccessToken();
    const payload = await authorized('/auth/me');
    return payload.data;
  },
  async logout() {
    try {
      await send('/auth/logout', { method: 'POST' });
    } finally {
      accessToken = null;
    }
  },
  async requestOtp(email) {
    return (await send('/auth/forgot-password', json('POST', { email }))).message;
  },
  async verifyOtp(email, otp) {
    return (await send('/auth/verify-otp', json('POST', { email, otp }))).data.resetToken;
  },
  async resetPassword({ email, resetToken, newPassword }) {
    return (await send('/auth/reset-password', json('POST', { email, resetToken, newPassword }))).message;
  },
};

export const productsApi = {
  list: async () => (await authorized('/products/admin')).data,
  create: async (body) => (await authorized('/products', json('POST', body))).data,
  update: async (id, body) => (await authorized(`/products/${id}`, json('PUT', body))).data,
  remove: async (id) => authorized(`/products/${id}`, { method: 'DELETE' }),
  inventory: async () => (await authorized('/products/inventory')).data,
  updateStock: async (id, stock) => (await authorized(`/products/${id}/stock`, json('PATCH', { stock }))).data,
};

export const clientsApi = {
  list: async () => (await authorized('/clients')).data,
  setBlocked: async (id, isBlocked) =>
    (await authorized(`/clients/${id}/${isBlocked ? 'block' : 'unblock'}`, { method: 'PATCH' })).data,
};

export const areasApi = {
  list: async () => (await authorized('/delivery-areas/admin')).data,
  create: async (body) => (await authorized('/delivery-areas', json('POST', body))).data,
  update: async (id, body) => (await authorized(`/delivery-areas/${id}`, json('PUT', body))).data,
  remove: async (id) => authorized(`/delivery-areas/${id}`, { method: 'DELETE' }),
};

export const ordersApi = {
  list: async () => (await authorized('/orders')).data,
  updateStatus: async (id, status) => (await authorized(`/orders/${id}/status`, json('PATCH', { status }))).data,
};

export const dashboardApi = {
  overview: async () => (await authorized('/dashboard/overview')).data,
};
