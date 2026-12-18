import { useState, type FormEvent } from 'react';
import { toast } from 'sonner';
import { api } from './api';
import { useApi } from './hooks';
import type { Course, Enrollment } from './types';
import { Async } from './ui';

function CourseForm({ course, onSaved, onCancel }: { course?: Course; onSaved: () => void; onCancel: () => void }) {
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    try {
      const f = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
      const body = JSON.stringify({ ...f, tuitionFee: Number(f.tuitionFee), capacity: Number(f.capacity) });
      await api(course ? `/courses/${course._id}` : '/courses', { method: course ? 'PATCH' : 'POST', body });
      toast.success('Đã lưu khóa học');
      onSaved();
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const field = (name: keyof Course, label: string, type = 'text') => (
    <label>
      {label}
      <input
        name={name} type={type} defaultValue={course?.[name] as string | number | undefined}
        required={name !== 'description'} min={name === 'capacity' ? 1 : type === 'number' ? 0 : undefined}
      />
    </label>
  );

  return (
    <form className="form" onSubmit={submit}>
      {field('title', 'Tên khóa học')}
      {field('category', 'Danh mục')}
      {field('instructor', 'Giảng viên')}
      {field('shortDescription', 'Mô tả ngắn')}
      {field('description', 'Mô tả chi tiết')}
      {field('tuitionFee', 'Học phí', 'number')}
      {field('capacity', 'Sĩ số tối đa', 'number')}
      <div>
        <button disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu'}</button>{' '}
        <button type="button" className="ghost" onClick={onCancel}>Hủy</button>
      </div>
    </form>
  );
}

function Enrollments({ course }: { course: Course }) {
  const { data, error } = useApi<Enrollment[]>(`/enrollments/course/${course._id}`);
  return (
    <section>
      <h2>Danh sách ghi danh: {course.title}</h2>
      <Async data={data} error={error}>
        {(rows) => (
          <div className="scroll">
            <table>
              <thead><tr><th>Họ tên</th><th>Email</th><th>Khóa học</th><th>Ngày ghi danh</th><th>Trạng thái</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td>{r.student.fullName}</td><td>{r.student.email}</td>
                    <td>{r.course.title}</td><td>{r.enrolledAt}</td><td>{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Async>
    </section>
  );
}

export default function AdminPage() {
  const { data, error, reload } = useApi<Course[]>('/courses/admin/all');
  const [editing, setEditing] = useState<Course | 'new' | null>(null);
  const [viewing, setViewing] = useState<Course | null>(null);
  const [confirmId, setConfirmId] = useState('');
  const [busyId, setBusyId] = useState('');

  async function act(c: Course, fn: () => Promise<unknown>, msg: string) {
    setBusyId(c._id);
    try {
      await fn();
      toast.success(msg);
      reload();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusyId('');
      setConfirmId('');
    }
  }
  const patch = (c: Course) => () =>
    api(`/courses/${c._id}`, { method: 'PATCH', body: JSON.stringify({ isHidden: !c.isHidden }) });

  return (
    <>
      <div className="row">
        <h1>Quản lý khóa học</h1>
        <button onClick={() => setEditing('new')}>Thêm khóa học</button>
      </div>
      {editing && (
        <CourseForm
          key={editing === 'new' ? 'new' : editing._id}
          course={editing === 'new' ? undefined : editing}
          onSaved={() => { setEditing(null); reload(); }}
          onCancel={() => setEditing(null)}
        />
      )}
      <Async data={data} error={error}>
        {(courses) => (
          <div className="scroll">
            <table>
              <thead><tr><th>Khóa học</th><th>Học phí</th><th>Sĩ số</th><th>Trạng thái</th><th></th></tr></thead>
              <tbody>
                {courses.map((c) => (
                  <tr key={c._id}>
                    <td>{c.title}<br /><span className="muted">{c.category}</span></td>
                    <td>{c.tuitionFee.toLocaleString('vi-VN')}</td>
                    <td>{c.enrolledCount}/{c.capacity}</td>
                    <td>{c.isHidden ? 'Đang ẩn' : 'Hiển thị'}</td>
                    <td className="actions">
                      <button className="ghost" onClick={() => setViewing(c)}>Ghi danh</button>
                      <button className="ghost" onClick={() => setEditing(c)}>Sửa</button>
                      <button className="ghost" disabled={busyId === c._id}
                        onClick={() => act(c, patch(c), c.isHidden ? 'Đã hiện khóa học' : 'Đã ẩn khóa học')}>
                        {c.isHidden ? 'Hiện' : 'Ẩn'}
                      </button>
                      <button className="danger" disabled={busyId === c._id}
                        onClick={() => confirmId === c._id
                          ? act(c, () => api(`/courses/${c._id}`, { method: 'DELETE' }), 'Đã xóa khóa học')
                          : setConfirmId(c._id)}>
                        {confirmId === c._id ? 'Chắc chắn xóa?' : 'Xóa'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Async>
      {viewing && <Enrollments key={viewing._id} course={viewing} />}
    </>
  );
}
