import { BrowserRouter, Link, Route, Routes } from 'react-router-dom';
import { Toaster } from 'sonner';
import { AuthProvider, ProtectedRoute, useAuth } from './auth';
import AuthPage from './AuthPage';
import CoursesPage from './CoursesPage';

function Nav() {
  const { user, logout } = useAuth();
  return (
    <nav>
      <Link to="/">PKS Portal</Link>
      {user?.role === 'STUDENT' && <Link to="/my-courses">Khóa học của tôi</Link>}
      {user?.role === 'ADMIN' && <Link to="/admin">Quản trị</Link>}
      {user ? <button onClick={logout}>Đăng xuất</button> : <Link to="/login">Đăng nhập</Link>}
    </nav>
  );
}

const Todo = ({ name }: { name: string }) => <p>TODO: {name}</p>;

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Nav />
        <main>
          <Routes>
            <Route path="/" element={<CoursesPage />} />
            <Route path="/login" element={<AuthPage key="login" mode="login" />} />
            <Route path="/register" element={<AuthPage key="register" mode="register" />} />
            <Route path="/courses/:id" element={<Todo name="Chi tiết và ghi danh" />} />
            <Route element={<ProtectedRoute role="STUDENT" />}>
              <Route path="/my-courses" element={<Todo name="Khóa học của tôi" />} />
            </Route>
            <Route element={<ProtectedRoute role="ADMIN" />}>
              <Route path="/admin" element={<Todo name="Quản lý khóa học và ghi danh" />} />
            </Route>
          </Routes>
        </main>
      </BrowserRouter>
      <Toaster richColors />
    </AuthProvider>
  );
}
