
export type ParentRelationship =
  | 'Father'
  | 'Mother'
  | 'Guardian'
  | 'Other';

export type ParentStatus = 'Active' | 'Inactive';

export interface Parent {
  id: number;
  parentCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  alternatePhone?: string;
  occupation?: string;
  relationship: ParentRelationship;
  studentIds: number[];
  address: string;
  status: ParentStatus;
}

export interface ParentResponse {
  parents: Parent[];
}
