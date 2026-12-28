import { useSyncExternalStore } from 'react';
import { getToken, onSessionChange } from '../../services/auth';
import Login from '../../pages/Admin/Login';

// Oturum yoksa sayfa yerine giriş ekranını gösterir
export default function RequireAdmin({ children }) {
  const token = useSyncExternalStore(onSessionChange, getToken);
  return token ? children : <Login />;
}
