import type { ReactNode } from 'react';

/** Xử lý Loading / Error / Empty state cho dữ liệu gọi từ API */
export function Async<T>({ data, error, children }: { data: T | null; error: string; children: (d: T) => ReactNode }) {
  if (error) return <p role="alert" className="error">{error}</p>;
  if (!data) return <p className="muted">Đang tải…</p>;
  if (Array.isArray(data) && !data.length) return <p className="muted">Chưa có dữ liệu.</p>;
  return <>{children(data)}</>;
}
