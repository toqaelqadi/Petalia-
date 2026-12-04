import { createContext, useContext } from 'react';

export const AdminStoreContext = createContext(null);

export function useAdminStore() {
  const store = useContext(AdminStoreContext);
  if (!store) {
    throw new Error('useAdminStore must be used inside AdminStoreProvider');
  }
  return store;
}
