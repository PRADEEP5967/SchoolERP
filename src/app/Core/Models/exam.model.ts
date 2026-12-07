export interface Exam {
  id: number;
  name: string;
  className: string;
  academicYear: string;
  startDate: string;
  endDate: string;
  status: 'Upcoming' | 'Ongoing' | 'Completed';
}

export interface ExamSchedule {
  id: number;
  examId: number;
  subjectId: number;
  className: string;
  section: string;
  examDate: string;
  maxMarks: number;
  passingMarks: number;
}

export interface ExamResponse {
  exams: Exam[];
  schedules: ExamSchedule[];
}

export interface ExamSubject {
  id: number;
  name: string;
  maxMarks: number;
  passingMarks: number;
}

export interface StudentMark {
  id: number;
  examId: number;
  studentId: number;
  admissionNumber: string;
  studentName: string;
  className: string;
  section: string;
  subjectMarks: {
    subjectId: number;
    subjectName: string;
    obtainedMarks: number;
    maxMarks: number;
  }[];
}

export interface ExamResult {
  student: StudentMark;
  totalObtained: number;
  totalMaximum: number;
  percentage: number;
  grade: string;
  result: 'Pass' | 'Fail';
}
