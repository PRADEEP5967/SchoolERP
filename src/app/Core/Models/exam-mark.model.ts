
export type ResultStatus = 'Pass' | 'Fail';

export interface ExamMark {
  id: number;
  examId: number;
  scheduleId: number;
  studentId: number;
  obtainedMarks: number;
  remarks: string;
}

export interface ExamMarkResponse {
  marks: ExamMark[];
}
