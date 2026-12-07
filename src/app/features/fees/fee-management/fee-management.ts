
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

import {
  FeeRecord,
  FeePayment,
  FeeType
} from '../../../Core/Models/fee.model';

import { Student } from '../../../Core/Models/student.model';
import { FeeService } from '../../../Core/Services/fee.service';
import { StudentService } from '../../../Core/Services/student.service';

@Component({
  selector: 'app-fee-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule
  ],
  templateUrl: './fee-management.html',
  styleUrl: './fee-management.scss'
})
export class FeeManagementComponent implements OnInit {
  private feeService = inject(FeeService);
  private studentService = inject(StudentService);

  fees: FeeRecord[] = [];
  payments: FeePayment[] = [];
  students: Student[] = [];

  isLoading = true;
  errorMessage = '';
  successMessage = '';

  searchTerm = '';
  statusFilter = 'All';

  showFeeForm = false;
  showPaymentForm = false;
  showHistory = false;

  selectedFee: FeeRecord | null = null;

  feeTypes: FeeType[] = [
    'Tuition Fee',
    'Admission Fee',
    'Examination Fee',
    'Transport Fee',
    'Library Fee',
    'Other'
  ];

  paymentMethods: FeePayment['paymentMethod'][] = [
    'Cash',
    'UPI',
    'Card',
    'Bank Transfer'
  ];

  feeForm = {
    studentId: 0,
    feeType: 'Tuition Fee' as FeeType,
    academicYear: '2026-2027',
    totalAmount: 0,
    dueDate: ''
  };

  paymentForm = {
    amount: 0,
    paymentDate: new Date().toISOString().slice(0, 10),
    paymentMethod: 'UPI' as FeePayment['paymentMethod'],
    transactionId: '',
    remarks: ''
  };

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.studentService.getStudents().subscribe({
      next: response => {
        this.students = response.students;

        this.feeService.getFees().subscribe({
          next: data => {
            this.fees = data.fees;
            this.payments = data.payments;
            this.isLoading = false;
          },
          error: () => this.handleError()
        });
      },
      error: () => this.handleError()
    });
  }

  private handleError(): void {
    this.errorMessage = 'Unable to load fee data. Please try again.';
    this.isLoading = false;
  }

  get filteredFees(): FeeRecord[] {
    const term = this.searchTerm.trim().toLowerCase();

    return this.fees.filter(fee => {
      const student = this.getStudent(fee.studentId);
      const studentName = student
        ? `${student.firstName} ${student.lastName}`.toLowerCase()
        : '';

      const matchesSearch =
        studentName.includes(term) ||
        fee.feeType.toLowerCase().includes(term) ||
        fee.academicYear.toLowerCase().includes(term);

      const matchesStatus =
        this.statusFilter === 'All' ||
        this.getStatus(fee) === this.statusFilter;

      return matchesSearch && matchesStatus;
    });
  }

  get totalFees(): number {
    return this.fees.reduce((sum, fee) => sum + fee.totalAmount, 0);
  }

  get totalCollected(): number {
    return this.fees.reduce((sum, fee) => sum + fee.paidAmount, 0);
  }

  get totalOutstanding(): number {
    return this.fees.reduce(
      (sum, fee) => sum + this.getBalance(fee),
      0
    );
  }

  get paidCount(): number {
    return this.fees.filter(f => this.getStatus(f) === 'Paid').length;
  }

  get pendingCount(): number {
    return this.fees.filter(f => this.getStatus(f) === 'Pending').length;
  }

  get overdueCount(): number {
    return this.fees.filter(f => this.getStatus(f) === 'Overdue').length;
  }

  getBalance(fee: FeeRecord): number {
    return Math.max(0, fee.totalAmount - fee.paidAmount);
  }

  getStatus(fee: FeeRecord): 'Paid' | 'Pending' | 'Overdue' {
    const balance = this.getBalance(fee);

    if (balance === 0) return 'Paid';

    const today = new Date().toISOString().slice(0, 10);

    if (fee.dueDate < today) return 'Overdue';

    return 'Pending';
  }

  getStudent(studentId: number): Student | undefined {
    return this.students.find(s => s.id === studentId);
  }

  getStudentName(studentId: number): string {
    const student = this.getStudent(studentId);

    return student
      ? `${student.firstName} ${student.lastName}`
      : 'Unknown Student';
  }

  openAddFee(): void {
    this.successMessage = '';
    this.errorMessage = '';

    this.feeForm = {
      studentId: 0,
      feeType: 'Tuition Fee',
      academicYear: '2026-2027',
      totalAmount: 0,
      dueDate: ''
    };

    this.showFeeForm = true;
  }

  saveFee(): void {
    const form = this.feeForm;

    if (
      !form.studentId ||
      !form.feeType ||
      !form.academicYear.trim() ||
      !form.dueDate ||
      form.totalAmount <= 0 ||
      !Number.isFinite(form.totalAmount)
    ) {
      this.errorMessage = 'Please enter valid fee details.';
      return;
    }

    const duplicate = this.fees.some(f =>
      f.studentId === form.studentId &&
      f.feeType === form.feeType &&
      f.academicYear === form.academicYear.trim()
    );

    if (duplicate) {
      this.errorMessage =
        'This fee type is already assigned to this student for this academic year.';
      return;
    }

    const newFee: FeeRecord = {
      id: Date.now(),
      studentId: form.studentId,
      feeType: form.feeType,
      academicYear: form.academicYear.trim(),
      totalAmount: Number(form.totalAmount),
      paidAmount: 0,
      dueDate: form.dueDate,
      createdAt: new Date().toISOString().slice(0, 10)
    };

    this.feeService.addFee(newFee);
    this.fees = [newFee, ...this.fees];

    this.showFeeForm = false;
    this.errorMessage = '';
    this.successMessage = 'Student fee assigned successfully.';
  }

  openPayment(fee: FeeRecord): void {
    if (this.getBalance(fee) <= 0) return;

    this.selectedFee = fee;
    this.paymentForm = {
      amount: this.getBalance(fee),
      paymentDate: new Date().toISOString().slice(0, 10),
      paymentMethod: 'UPI',
      transactionId: '',
      remarks: ''
    };

    this.errorMessage = '';
    this.successMessage = '';
    this.showPaymentForm = true;
  }

  savePayment(): void {
    const fee = this.selectedFee;

    if (!fee) return;

    const amount = Number(this.paymentForm.amount);

    if (
      !Number.isFinite(amount) ||
      amount <= 0 ||
      amount > this.getBalance(fee)
    ) {
      this.errorMessage = 'Enter a valid payment amount within the outstanding balance.';
      return;
    }

    if (!this.paymentForm.paymentDate) {
      this.errorMessage = 'Please select a payment date.';
      return;
    }

    const payment: FeePayment = {
      id: Date.now(),
      feeRecordId: fee.id,
      amount,
      paymentDate: this.paymentForm.paymentDate,
      paymentMethod: this.paymentForm.paymentMethod,
      transactionId: this.paymentForm.transactionId.trim(),
      remarks: this.paymentForm.remarks.trim()
    };

    const saved = this.feeService.addPayment(payment);

    if (!saved) {
      this.errorMessage = 'Payment could not be saved. Please check the amount.';
      return;
    }

    this.fees = this.fees.map(f =>
      f.id === fee.id
        ? { ...f, paidAmount: f.paidAmount + amount }
        : f
    );

    this.payments = [payment, ...this.payments];
    this.showPaymentForm = false;
    this.selectedFee = null;
    this.errorMessage = '';
    this.successMessage = 'Payment recorded successfully.';
  }

  deleteFee(fee: FeeRecord): void {
    if (fee.paidAmount > 0) {
      alert('This fee has payments recorded. It cannot be deleted.');
      return;
    }

    if (!confirm('Are you sure you want to delete this fee record?')) {
      return;
    }

    this.feeService.deleteFee(fee.id);
    this.fees = this.fees.filter(f => f.id !== fee.id);
    this.successMessage = 'Fee record deleted successfully.';
  }

  openHistory(fee: FeeRecord): void {
    this.selectedFee = fee;
    this.showHistory = true;
  }

  get selectedPayments(): FeePayment[] {
    if (!this.selectedFee) return [];

    return this.payments
      .filter(p => p.feeRecordId === this.selectedFee?.id)
      .sort((a, b) => b.paymentDate.localeCompare(a.paymentDate));
  }

  closeModals(): void {
    this.showFeeForm = false;
    this.showPaymentForm = false;
    this.showHistory = false;
    this.selectedFee = null;
    this.errorMessage = '';
  }

  retry(): void {
    this.loadData();
  }
}
