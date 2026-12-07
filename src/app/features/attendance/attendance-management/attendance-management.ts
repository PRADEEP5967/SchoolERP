import {
  Component,
  DestroyRef,
  OnInit,
  inject
} from '@angular/core';

import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

import { StudentService } from '../../../Core/Services/student.service';
import { AttendanceService } from '../../../Core/Services/attendance.service';

import { Student } from '../../../Core/Models/student.model';

import {
  AttendanceRecord,
  AttendanceStatus
} from '../../../Core/Models/attendance.model';

type AttendanceSelection = AttendanceStatus | 'Unmarked';

@Component({
  selector: 'app-attendance-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule
  ],
  templateUrl: './attendance-management.html',
  styleUrl: './attendance-management.scss'
})
export class AttendanceManagementComponent implements OnInit {

  private studentService = inject(StudentService);
  private attendanceService = inject(AttendanceService);
  private destroyRef = inject(DestroyRef);

  students: Student[] = [];

  readonly today = this.getLocalDate();
  selectedDate = this.today;
  selectedClass = '';
  selectedSection = '';

  attendanceStatus: Record<number, AttendanceSelection> = {};

  isLoading = false;
  errorMessage = '';
  saveMessage = '';

  ngOnInit(): void {
    this.loadStudents();
  }

  private getLocalDate(): string {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  loadStudents(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.studentService.getStudents()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe({

        next: () => {

          this.studentService.getStudentsFromStore()
            .pipe(takeUntilDestroyed(this.destroyRef))
            .subscribe(students => {

              this.students = students.filter(
                student => student.status === 'Active'
              );

              this.selectedClass = this.classes[0] ?? '';
              this.selectedSection = this.sections[0] ?? '';

              this.loadAttendance();
              this.isLoading = false;
            });

        },

        error: error => {
          console.error('Student loading error:', error);
          this.errorMessage = 'Unable to load students.';
          this.isLoading = false;
        }

      });
  }

  get classes(): string[] {
    return [...new Set(
      this.students.map(student => student.className)
    )].sort();
  }

  get sections(): string[] {

    return [...new Set(
      this.students
        .filter(student => student.className === this.selectedClass)
        .map(student => student.section)
    )].sort();
  }

  get filteredStudents(): Student[] {

    return this.students.filter(student =>
      student.className === this.selectedClass &&
      student.section === this.selectedSection
    );
  }

  get totalStudents(): number {
    return this.filteredStudents.length;
  }

  get presentCount(): number {
    return this.filteredStudents.filter(
      student => this.attendanceStatus[student.id] === 'Present'
    ).length;
  }

  get absentCount(): number {
    return this.filteredStudents.filter(
      student => this.attendanceStatus[student.id] === 'Absent'
    ).length;
  }

  get lateCount(): number {
    return this.filteredStudents.filter(
      student => this.attendanceStatus[student.id] === 'Late'
    ).length;
  }

  get unmarkedCount(): number {
    return this.filteredStudents.filter(
      student => !this.attendanceStatus[student.id] ||
        this.attendanceStatus[student.id] === 'Unmarked'
    ).length;
  }

  get attendancePercentage(): number {

    if (this.totalStudents === 0) {
      return 0;
    }

    return Math.round(
      (this.presentCount / this.totalStudents) * 100
    );
  }

  onClassChange(): void {
    this.selectedSection = this.sections[0] ?? '';
    this.loadAttendance();
  }

  onSectionChange(): void {
    this.loadAttendance();
  }

  onDateChange(): void {
    this.loadAttendance();
  }

  loadAttendance(): void {

    this.saveMessage = '';

    this.attendanceStatus = {};

    if (!this.selectedDate || !this.selectedClass || !this.selectedSection) {
      return;
    }

    const records = this.attendanceService.getRecordsFor(
      this.selectedDate,
      this.selectedClass,
      this.selectedSection
    );

    this.filteredStudents.forEach(student => {

      const existingRecord = records.find(
        record => record.studentId === student.id
      );

      this.attendanceStatus[student.id] =
        existingRecord?.status ?? 'Unmarked';

    });
  }

  markAllPresent(): void {

    this.filteredStudents.forEach(student => {
      this.attendanceStatus[student.id] = 'Present';
    });

    this.saveMessage = '';
  }

  clearAttendance(): void {

    this.filteredStudents.forEach(student => {
      this.attendanceStatus[student.id] = 'Unmarked';
    });

    this.saveMessage = '';
  }

  saveAttendance(): void {

    if (!this.selectedDate || !this.selectedClass || !this.selectedSection) {
      return;
    }

    if (this.unmarkedCount > 0) {
      this.saveMessage =
        `Please mark attendance for all ${this.unmarkedCount} remaining students.`;
      return;
    }

    const markedAt = new Date().toISOString();

    const records: AttendanceRecord[] = this.filteredStudents.map(student => ({
      date: this.selectedDate,
      studentId: student.id,
      className: student.className,
      section: student.section,
      status: this.attendanceStatus[student.id] as AttendanceStatus,
      markedAt
    }));

    this.attendanceService.saveAttendance(records);

    this.saveMessage = 'Attendance saved successfully!';
  }
}
