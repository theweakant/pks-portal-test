export type Course = {
  _id: string; title: string; category: string; instructor: string; shortDescription: string;
  description: string; tuitionFee: number; capacity: number; enrolledCount: number; isHidden: boolean;
};
export type Enrollment = {
  id: string; status: string; enrolledAt: string;
  student: { fullName: string; email: string };
  course: { _id: string; title: string; category: string; instructor: string };
};
