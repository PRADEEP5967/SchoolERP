export type TeacherStatus = 'Active' | 'Inactive';

export interface Teacher {
  id: number;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  gender: 'Male' | 'Female' | 'Other';
  qualification: string;
  subject: string;
  assignedClass: string;
  joiningDate: string;
  status: TeacherStatus;
}

export interface TeacherResponse {
  teachers: Teacher[];
}
