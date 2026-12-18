import { Link } from 'react-router-dom';
import { useApi } from './hooks';
import type { Enrollment } from './types';
import { Async } from './ui';

export default function MyCourses() {
  const { data, error } = useApi<Enrollment[]>('/enrollments/me');
  return (
    <>
      <h1>Khóa học của tôi</h1>
      <Async data={data} error={error}>
        {(rows) => (
          <div className="scroll">
            <table>
              <thead><tr><th>Khóa học</th><th>Ngày ghi danh</th><th>Trạng thái</th></tr></thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td><Link to={`/courses/${r.course._id}`}>{r.course.title}</Link></td>
                    <td>{r.enrolledAt}</td>
                    <td>{r.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Async>
    </>
  );
}
