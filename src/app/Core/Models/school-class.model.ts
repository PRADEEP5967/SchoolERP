export interface SchoolClass {
  id: number;
  className: string;
  classTeacher: string;
  capacity: number;
  sections: string[];
  status: 'Active' | 'Inactive';
}

export interface ClassResponse {
  classes: SchoolClass[];
}
