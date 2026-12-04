import { useCallback, useEffect, useState } from 'react';
import { areasApi, authApi, clientsApi, dashboardApi, ordersApi, productsApi, setUnauthorizedHandler } from '../api';
import { AdminStoreContext } from './admin-store-context';

const withName = (admin) => ({ ...admin, name: `${admin.firstName} ${admin.lastName}`.trim() });
const replaceById = (items, updated) => items.map((item) => (item._id === updated._id ? updated : item));
const requestDashboardData = () =>
  Promise.allSettled([
    productsApi.list(),
    ordersApi.list(),
    clientsApi.list(),
    areasApi.list(),
    dashboardApi.overview(),
  ]);

export function AdminStoreProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [sessionExpired, setSessionExpired] = useState(false);

  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [clients, setClients] = useState([]);
  const [areas, setAreas] = useState([]);
  const [overview, setOverview] = useState(null);
  const [isDataLoading, setIsDataLoading] = useState(false);
  const [dataError, setDataError] = useState(null);
  const [notice, setNotice] = useState(null);

  const notify = (message, tone = 'success') => setNotice({ id: Date.now(), message, tone });
  const dismissNotice = useCallback(() => setNotice(null), []);
  const clearDashboardData = useCallback(() => {
    setProducts([]);
    setOrders([]);
    setClients([]);
    setAreas([]);
    setOverview(null);
    setIsDataLoading(false);
    setDataError(null);
  }, []);

  // Runs an API call; shows its error as a toast and returns the result, or null on failure.
  const attempt = async (action, successMessage) => {
    try {
      const result = await action();
      if (successMessage) notify(successMessage);
      return { ok: true, result };
    } catch (error) {
      if (error.status !== 401) notify(error.message, 'error');
      return { ok: false, result: null };
    }
  };

  // A 401 that cannot be refreshed means the session is over: the protected layout then redirects to /login.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setSessionExpired(true);
      setAdmin(null);
      clearDashboardData();
    });
  }, [clearDashboardData]);

  // Restore the session from the refresh cookie when the app loads.
  useEffect(() => {
    let isActive = true;
    authApi
      .restoreSession()
      .then((data) => {
        if (isActive) {
          setIsDataLoading(true);
          setAdmin(withName(data));
        }
      })
      .catch(() => {
        if (isActive) setAdmin(null);
      })
      .finally(() => {
        if (isActive) setIsAuthLoading(false);
      });
    return () => {
      isActive = false;
    };
  }, []);

  const applyDashboardData = useCallback((results) => {
    const [productsResult, ordersResult, clientsResult, areasResult, overviewResult] = results;
    if (productsResult.status === 'fulfilled') setProducts(productsResult.value);
    if (ordersResult.status === 'fulfilled') setOrders(ordersResult.value);
    if (clientsResult.status === 'fulfilled') setClients(clientsResult.value);
    if (areasResult.status === 'fulfilled') setAreas(areasResult.value);
    if (overviewResult.status === 'fulfilled') setOverview(overviewResult.value);

    const failed = results.find((result) => result.status === 'rejected');
    if (failed && failed.reason?.status !== 401) {
      setDataError(failed.reason?.message ?? 'Could not load dashboard data.');
    } else {
      setDataError(null);
    }
    setIsDataLoading(false);
  }, []);

  const loadData = useCallback(async () => {
    setIsDataLoading(true);
    setDataError(null);
    applyDashboardData(await requestDashboardData());
  }, [applyDashboardData]);

  const adminId = admin?._id ?? admin?.id;
  useEffect(() => {
    if (!adminId) return undefined;
    let isActive = true;
    requestDashboardData().then((results) => {
      if (isActive) applyDashboardData(results);
    });
    return () => {
      isActive = false;
    };
  }, [adminId, applyDashboardData]);

  // Overview counts change after most edits, so refresh them quietly.
  const refreshOverview = async () => {
    try {
      setOverview(await dashboardApi.overview());
    } catch {
      // The next full load will correct the numbers.
    }
  };

  // Returns an error message, or null on success.
  const login = async (email, password) => {
    try {
      const data = await authApi.login(email, password);
      setSessionExpired(false);
      setIsDataLoading(true);
      setAdmin(withName(data));
      return null;
    } catch (error) {
      return error.message;
    }
  };

  const logout = async () => {
    setSessionExpired(false);
    clearDashboardData();
    try {
      await authApi.logout();
    } catch {
      // The cookie may already be gone; the local session is cleared either way.
    }
    setAdmin(null);
  };

  // ----- Products -----
  const addProduct = async (data) => {
    const { ok, result } = await attempt(() => productsApi.create(data), `${data.name} was added to products`);
    if (ok) {
      setProducts((current) => [result, ...current]);
      refreshOverview();
    }
    return ok;
  };

  const updateProduct = async (id, data) => {
    const { ok, result } = await attempt(() => productsApi.update(id, data), `${data.name} was updated`);
    if (ok) {
      setProducts((current) => replaceById(current, result));
      refreshOverview();
    }
    return ok;
  };

  const deleteProduct = async (id) => {
    const name = products.find((product) => product._id === id)?.name ?? 'Product';
    const { ok } = await attempt(() => productsApi.remove(id), `${name} was deleted`);
    if (ok) {
      setProducts((current) => current.filter((product) => product._id !== id));
      refreshOverview();
    }
    return ok;
  };

  // Returns the backend's { id, name, stock, stockStatus }, or null on failure.
  const updateStock = async (id, stock) => {
    const { ok, result } = await attempt(() => productsApi.updateStock(id, stock), 'Stock quantity updated');
    if (ok) {
      setProducts((current) => current.map((product) => (product._id === id ? { ...product, stock: result.stock } : product)));
      refreshOverview();
    }
    return ok ? result : null;
  };

  // ----- Orders -----
  const updateOrderStatus = async (id, status) => {
    const order = orders.find((item) => item._id === id);
    const { ok, result } = await attempt(() => ordersApi.updateStatus(id, status), `Order ${order?.orderNumber ?? ''} marked as ${status}`);
    if (ok) {
      // The reply is not populated, so keep the client and area objects we already have.
      setOrders((current) => current.map((item) => (item._id === id ? { ...item, status: result.status, updatedAt: result.updatedAt } : item)));
      if (status === 'cancelled') {
        // Cancelling gives the stock back on the server.
        productsApi.list().then(setProducts).catch(() => {});
      }
      refreshOverview();
    }
    return ok;
  };

  // ----- Clients -----
  const setClientBlocked = async (id, isBlocked) => {
    const { ok, result } = await attempt(() => clientsApi.setBlocked(id, isBlocked), isBlocked ? 'Client blocked' : 'Client unblocked');
    if (ok) setClients((current) => replaceById(current, result));
    return ok;
  };

  // ----- Delivery areas -----
  const addArea = async (data) => {
    const { ok, result } = await attempt(() => areasApi.create(data), `${data.name} delivery area added`);
    if (ok) setAreas((current) => [...current, result].sort((a, b) => a.name.localeCompare(b.name)));
    return ok;
  };

  const updateArea = async (id, data) => {
    const { ok, result } = await attempt(() => areasApi.update(id, data), `${data.name ?? 'Delivery area'} delivery area updated`);
    if (ok) setAreas((current) => replaceById(current, result).sort((a, b) => a.name.localeCompare(b.name)));
    return ok;
  };

  const deleteArea = async (id) => {
    const name = areas.find((area) => area._id === id)?.name ?? 'Delivery area';
    const { ok } = await attempt(() => areasApi.remove(id), `${name} delivery area deleted`);
    if (ok) setAreas((current) => current.filter((area) => area._id !== id));
    return ok;
  };

  const toggleAreaActive = async (id) => {
    const area = areas.find((item) => item._id === id);
    if (!area) return false;
    const { ok, result } = await attempt(
      () => areasApi.update(id, { isActive: !area.isActive }),
      area.isActive ? 'Delivery area deactivated' : 'Delivery area activated',
    );
    if (ok) setAreas((current) => replaceById(current, result));
    return ok;
  };

  const value = {
    isAuthenticated: Boolean(admin),
    isAuthLoading,
    sessionExpired,
    admin,
    login,
    logout,
    isDataLoading,
    dataError,
    reload: loadData,
    overview,
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    updateStock,
    orders,
    updateOrderStatus,
    clients,
    setClientBlocked,
    areas,
    addArea,
    updateArea,
    deleteArea,
    toggleAreaActive,
    notice,
    dismissNotice,
  };

  return <AdminStoreContext.Provider value={value}>{children}</AdminStoreContext.Provider>;
}

