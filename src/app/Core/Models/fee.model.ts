
export type FeeStatus = 'Paid' | 'Pending' | 'Overdue';

export type FeeType =
  | 'Tuition Fee'
  | 'Admission Fee'
  | 'Examination Fee'
  | 'Transport Fee'
  | 'Library Fee'
  | 'Other';

export interface FeeRecord {
  id: number;
  studentId: number;
  feeType: FeeType;
  academicYear: string;
  totalAmount: number;
  paidAmount: number;
  dueDate: string;
  createdAt: string;
}

export interface FeePayment {
  id: number;
  feeRecordId: number;
  amount: number;
  paymentDate: string;
  paymentMethod: 'Cash' | 'UPI' | 'Card' | 'Bank Transfer';
  transactionId: string;
  remarks: string;
}

export interface FeeResponse {
  fees: FeeRecord[];
  payments: FeePayment[];
}
