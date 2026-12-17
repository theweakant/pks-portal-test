import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { api } from './api';
import { useAuth, type User } from './auth';

export default function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const { state } = useLocation();

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    try {
      const body = JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)));
      const res = await api<{ accessToken: string; user: User }>(`/auth/${mode}`, { method: 'POST', body });
      login(res.accessToken, res.user);
      toast.success('Đăng nhập thành công');
      navigate(state?.from ?? '/', { replace: true });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="auth" onSubmit={submit}>
      <h1>{mode === 'login' ? 'Đăng nhập' : 'Đăng ký'}</h1>
      {mode === 'register' && <input name="fullName" placeholder="Họ tên" required />}
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Mật khẩu" minLength={6} required />
      <button disabled={busy}>{busy ? 'Đang xử lý…' : 'Tiếp tục'}</button>
      <Link to={mode === 'login' ? '/register' : '/login'}>
        {mode === 'login' ? 'Tạo tài khoản' : 'Đã có tài khoản'}
      </Link>
    </form>
  );
}
