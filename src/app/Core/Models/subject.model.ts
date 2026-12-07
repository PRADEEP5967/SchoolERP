
export type SubjectType = 'Compulsory' | 'Optional';

export type SubjectStatus = 'Active' | 'Inactive';

export interface Subject {
  id: number;
  subjectCode: string;
  subjectName: string;
  description: string;
  className: string;
  section: string;
  teacherId: number | null;
  subjectType: SubjectType;
  weeklyPeriods: number;
  status: SubjectStatus;
}

export interface SubjectResponse {
  subjects: Subject[];
}
