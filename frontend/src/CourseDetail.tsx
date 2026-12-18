import { useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'sonner';
import { api } from './api';
import { useAuth } from './auth';
import { useApi } from './hooks';
import type { Course } from './types';
import { Async } from './ui';

export default function CourseDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const { data, error, reload } = useApi<Course>(`/courses/${id}`);
  const [busy, setBusy] = useState(false);

  async function enroll() {
    if (!user) return navigate('/login', { state: { from: location.pathname } });
    setBusy(true);
    try {
      await api(`/enrollments/${id}`, { method: 'POST' });
      toast.success('Ghi danh thành công');
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Async data={data} error={error}>
      {(c) => {
        const full = c.enrolledCount >= c.capacity;
        return (
          <article className="detail">
            <h1>{c.title}</h1>
            <p className="muted">{c.category}, giảng viên {c.instructor}</p>
            <p>{c.description || c.shortDescription}</p>
            <p><strong>{c.tuitionFee.toLocaleString('vi-VN')} ₫</strong></p>
            <p>
              {c.enrolledCount}/{c.capacity} học viên:{' '}
              <span className={full ? 'badge off' : 'badge on'}>{full ? 'Hết chỗ' : 'Còn chỗ'}</span>
            </p>
            <button disabled={busy || full || user?.role === 'ADMIN'} onClick={enroll}>
              {busy ? 'Đang xử lý…' : full ? 'Hết chỗ' : 'Ghi danh'}
            </button>
          </article>
        );
      }}
    </Async>
  );
}
