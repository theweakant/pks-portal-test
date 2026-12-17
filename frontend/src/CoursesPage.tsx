import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from './api';

type Course = {
  _id: string; title: string; category: string; instructor: string; shortDescription: string;
  tuitionFee: number; capacity: number; enrolledCount: number;
};

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[] | null>(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');

  useEffect(() => {
    api<Course[]>('/courses').then(setCourses).catch((e: Error) => setError(e.message));
  }, []);

  if (error) return <p role="alert">{error}</p>;
  if (!courses) return <p>Đang tải khóa học…</p>;
  const shown = courses.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase()) && (!category || c.category === category));

  return (
    <>
      <div className="filters">
        <input placeholder="Tìm theo tên" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">Tất cả danh mục</option>
          {[...new Set(courses.map((c) => c.category))].map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>
      {!shown.length && <p>Không có khóa học phù hợp.</p>}
      <div className="grid">
        {shown.map((c) => (
          <Link className="card" key={c._id} to={`/courses/${c._id}`}>
            <h2>{c.title}</h2>
            <p>{c.category}, giảng viên {c.instructor}</p>
            <p>{c.shortDescription}</p>
            <strong>{c.tuitionFee.toLocaleString('vi-VN')} ₫</strong>
            <p>{c.enrolledCount}/{c.capacity} học viên: {c.enrolledCount < c.capacity ? 'Còn chỗ' : 'Hết chỗ'}</p>
          </Link>
        ))}
      </div>
    </>
  );
}
