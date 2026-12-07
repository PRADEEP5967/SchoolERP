export type AttendanceStatus = 'Present' | 'Absent' | 'Late';

export interface AttendanceRecord {
  date: string;
  studentId: number;
  className: string;
  section: string;
  status: AttendanceStatus;
  markedAt: string;
}
