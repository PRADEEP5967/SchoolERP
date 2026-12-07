
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { StudentService } from '../../../Core/Services/student.service';
import { AttendanceService } from '../../../Core/Services/attendance.service';
import { FeeService } from '../../../Core/Services/fee.service';

import { Student } from '../../../Core/Models/student.model';
import { AttendanceRecord } from '../../../Core/Models/attendance.model';
import { FeeRecord } from '../../../Core/Models/fee.model';

type ReportTab = 'students' | 'attendance' | 'fees';

@Component({
  selector: 'app-report-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './report-management.html',
  styleUrl: './report-management.scss'
})
export class ReportManagementComponent implements OnInit {
  private studentService = inject(StudentService);
  private attendanceService = inject(AttendanceService);
  private feeService = inject(FeeService);

  activeTab: ReportTab = 'students';

  students: Student[] = [];
  attendanceRecords: AttendanceRecord[] = [];
  fees: FeeRecord[] = [];

  isLoading = true;
  errorMessage = '';

  studentSearch = '';
  studentClassFilter = 'All';
  studentStatusFilter = 'All';

  attendanceClassFilter = 'All';
  attendanceFromDate = '';
  attendanceToDate = '';

  feeStatusFilter = 'All';

  ngOnInit(): void {
    this.loadReports();
  }

  loadReports(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.studentService.getStudents().subscribe({
      next: response => {
        this.students = response.students ?? [];

        this.attendanceRecords = this.attendanceService.getRecords();

        this.feeService.getFees().subscribe({
          next: response => {
            this.fees = response.fees ?? [];
            this.isLoading = false;
          },
          error: () => {
            this.errorMessage = 'Unable to load fee report data.';
            this.isLoading = false;
          }
        });
      },
      error: () => {
        this.errorMessage = 'Unable to load report data. Please try again.';
        this.isLoading = false;
      }
    });
  }

  setTab(tab: ReportTab): void {
    this.activeTab = tab;
  }

  get classes(): string[] {
    return [...new Set(this.students.map(s => s.className))]
      .sort((a, b) => a.localeCompare(b));
  }

  get filteredStudents(): Student[] {
    const search = this.studentSearch.trim().toLowerCase();

    return this.students.filter(student => {
      const fullName = `${student.firstName} ${student.lastName}`.toLowerCase();

      const matchesSearch =
        !search ||
        fullName.includes(search) ||
        student.admissionNumber.toLowerCase().includes(search);

      const matchesClass =
        this.studentClassFilter === 'All' ||
        student.className === this.studentClassFilter;

      const matchesStatus =
        this.studentStatusFilter === 'All' ||
        student.status === this.studentStatusFilter;

      return matchesSearch && matchesClass && matchesStatus;
    });
  }

  get filteredAttendance(): AttendanceRecord[] {
    return this.attendanceRecords.filter(record => {
      const matchesClass =
        this.attendanceClassFilter === 'All' ||
        record.className === this.attendanceClassFilter;

      const matchesFrom =
        !this.attendanceFromDate ||
        record.date >= this.attendanceFromDate;

      const matchesTo =
        !this.attendanceToDate ||
        record.date <= this.attendanceToDate;

      return matchesClass && matchesFrom && matchesTo;
    });
  }

  get attendancePresent(): number {
    return this.filteredAttendance.filter(r => r.status === 'Present').length;
  }

  get attendanceAbsent(): number {
    return this.filteredAttendance.filter(r => r.status === 'Absent').length;
  }

  get attendanceLate(): number {
    return this.filteredAttendance.filter(r => r.status === 'Late').length;
  }

  get attendanceRate(): number {
    const total = this.filteredAttendance.length;
    if (!total) return 0;

    return Math.round(
      ((this.attendancePresent + this.attendanceLate) / total) * 100
    );
  }

  get filteredFees(): FeeRecord[] {
    return this.fees.filter(fee => {
      const status = this.getFeeStatus(fee);

      return this.feeStatusFilter === 'All' ||
        status === this.feeStatusFilter;
    });
  }

  get totalFeeAmount(): number {
    return this.filteredFees.reduce((sum, fee) => sum + fee.totalAmount, 0);
  }

  get totalPaidAmount(): number {
    return this.filteredFees.reduce((sum, fee) => sum + fee.paidAmount, 0);
  }

  get totalOutstanding(): number {
    return this.filteredFees.reduce(
      (sum, fee) => sum + Math.max(0, fee.totalAmount - fee.paidAmount),
      0
    );
  }

  getFeeStatus(fee: FeeRecord): 'Paid' | 'Pending' | 'Overdue' {
    const balance = fee.totalAmount - fee.paidAmount;

    if (balance <= 0) return 'Paid';

    // Use local calendar date rather than UTC.
    const today = new Date();
    const localToday = [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0')
    ].join('-');

    return fee.dueDate < localToday ? 'Overdue' : 'Pending';
  }

  getStudentName(studentId: number): string {
    const student = this.students.find(s => s.id === studentId);
    return student
      ? `${student.firstName} ${student.lastName}`
      : 'Unknown student';
  }

  exportStudents(): void {
    const rows = this.filteredStudents.map(student => ({
      AdmissionNumber: student.admissionNumber,
      FirstName: student.firstName,
      LastName: student.lastName,
      Email: student.email,
      Phone: student.phone,
      Class: student.className,
      Section: student.section,
      Status: student.status
    }));

    this.exportCsv('student-report.csv', rows);
  }

  exportAttendance(): void {
    const rows = this.filteredAttendance.map(record => ({
      Student: this.getStudentName(record.studentId),
      Date: record.date,
      Class: record.className,
      Section: record.section,
      Status: record.status
    }));

    this.exportCsv('attendance-report.csv', rows);
  }

  exportFees(): void {
    const rows = this.filteredFees.map(fee => ({
      Student: this.getStudentName(fee.studentId),
      FeeType: fee.feeType,
      AcademicYear: fee.academicYear,
      TotalAmount: fee.totalAmount,
      PaidAmount: fee.paidAmount,
      Outstanding: Math.max(0, fee.totalAmount - fee.paidAmount),
      DueDate: fee.dueDate,
      Status: this.getFeeStatus(fee)
    }));

    this.exportCsv('fee-report.csv', rows);
  }

  private exportCsv(filename: string, rows: Record<string, string | number>[]): void {
    if (!rows.length) {
      alert('There is no data to export.');
      return;
    }

    const headers = Object.keys(rows[0]);

    const escapeCsv = (value: string | number): string => {
      const text = String(value);
      return `"${text.replace(/"/g, '""')}"`;
    };

    const csv = [
      headers.map(escapeCsv).join(','),
      ...rows.map(row => headers.map(header => escapeCsv(row[header])).join(','))
    ].join('\r\n');

    // BOM helps Excel display UTF-8 correctly.
    const blob = new Blob(['\uFEFF' + csv], {
      type: 'text/csv;charset=utf-8;'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = filename;
    link.click();

    URL.revokeObjectURL(url);
  }
}
