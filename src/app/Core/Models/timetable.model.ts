export type WeekDay =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday';

export interface TimetableEntry {
  id: number;
  className: string;
  section: string;
  day: WeekDay;
  subject: string;
  teacherName: string;
  roomNumber: string;
  startTime: string;
  endTime: string;
}

export interface TimetableResponse {
  timetable: TimetableEntry[];
}
