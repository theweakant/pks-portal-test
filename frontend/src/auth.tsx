import { createContext, useContext, useState, type ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';

export type User = { id: string; fullName: string; email: string; role: 'STUDENT' | 'ADMIN' };
type Auth = { user: User | null; login: (token: string, user: User) => void; logout: () => void };
const Context = createContext<Auth>(null!);
export const useAuth = () => useContext(Context);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(() => JSON.parse(localStorage.getItem('user') ?? 'null'));
  const login = (token: string, u: User) => {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(u));
    setUser(u);
  };
  const logout = () => { localStorage.clear(); setUser(null); };
  return <Context.Provider value={{ user, login, logout }}>{children}</Context.Provider>;
}

export function ProtectedRoute({ role }: { role: User['role'] }) {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" state={{ from: location.pathname }} replace />;
  return user.role === role ? <Outlet /> : <Navigate to="/" replace />;
}
