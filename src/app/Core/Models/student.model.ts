
export interface Student {
  id: number;
  admissionNumber: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  gender: 'Male' | 'Female' | 'Other';
  className: string;
  section: string;
  admissionDate: string;
  status: 'Active' | 'Inactive' | 'Pending';
}

export interface StudentResponse {
  students: Student[];
}
