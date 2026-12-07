
import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

import { Exam, ExamSchedule } from '../../../Core/Models/exam.model';
import { Student } from '../../../Core/Models/student.model';
import { ExamMark } from '../../../Core/Models/exam-mark.model';

import { ExamService } from '../../../Core/Services/exam.service';
import { StudentService } from '../../../Core/Services/student.service';
import { ExamMarkService } from '../../../Core/Services/exam-mark.service';
import { Subject } from '../../../Core/Models/subject.model';
import { SubjectService } from '../../../Core/Services/subject.service';

interface MarkRow {
  student: Student;
  obtainedMarks: number | null;
  remarks: string;
}

@Component({
  selector: 'app-marks-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule
  ],
  templateUrl: './marks-management.html',
  styleUrl: './marks-management.scss'
})
export class MarksManagementComponent implements OnInit {
  private examService = inject(ExamService);
  private studentService = inject(StudentService);
  private markService = inject(ExamMarkService);
  private subjectService = inject(SubjectService);
  private changeDetectorRef = inject(ChangeDetectorRef);

  exams: Exam[] = [];
  schedules: ExamSchedule[] = [];
  students: Student[] = [];
  savedMarks: ExamMark[] = [];
  subjects: Subject[] = [];

  rows: MarkRow[] = [];

  selectedExamId: number | null = null;
  selectedScheduleId: number | null = null;

  isLoading = true;
  isSaving = false;
  errorMessage = '';
  successMessage = '';

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.examService.getExams().subscribe({
      next: examResponse => {
        this.exams = examResponse.exams;
        this.schedules = examResponse.schedules;

        this.studentService.getStudents().subscribe({
          next: studentResponse => {
            this.students = studentResponse.students;

            this.markService.getMarks().subscribe({
              next: response => {
                this.savedMarks = response.marks;

                this.subjectService.getSubjects().subscribe({
                  next: subjectResponse => {
                    this.subjects = subjectResponse.subjects ?? [];
                    this.isLoading = false;
                    this.changeDetectorRef.markForCheck();
                  },
                  error: () => this.handleLoadError()
                });
              },
              error: () => this.handleLoadError()
            });
          },
          error: () => this.handleLoadError()
        });
      },
      error: () => this.handleLoadError()
    });
  }

  private handleLoadError(): void {
    this.errorMessage =
      'Unable to load examination, student, or marks data.';
    this.isLoading = false;
    this.changeDetectorRef.markForCheck();
  }

  get selectedExam(): Exam | undefined {
    return this.exams.find(e => e.id === this.selectedExamId);
  }

  get availableSchedules(): ExamSchedule[] {
    if (this.selectedExamId === null) return [];

    return this.schedules
      .filter(s => s.examId === this.selectedExamId)
      .sort((a, b) => a.examDate.localeCompare(b.examDate));
  }

  get selectedSchedule(): ExamSchedule | undefined {
    return this.schedules.find(s => s.id === this.selectedScheduleId);
  }

  get totalStudents(): number {
    return this.rows.length;
  }

  get enteredCount(): number {
    return this.rows.filter(r => r.obtainedMarks !== null).length;
  }

  get passedCount(): number {
    const schedule = this.selectedSchedule;
    if (!schedule) return 0;

    return this.rows.filter(
      r => r.obtainedMarks !== null &&
        r.obtainedMarks >= schedule.passingMarks
    ).length;
  }

  get failedCount(): number {
    return this.enteredCount - this.passedCount;
  }

  onExamChange(): void {
    this.selectedScheduleId = null;
    this.rows = [];
    this.successMessage = '';
  }

  onScheduleChange(): void {
    this.successMessage = '';

    const schedule = this.selectedSchedule;

    if (!schedule) {
      this.rows = [];
      return;
    }

    const classStudents = this.students.filter(student =>
      student.className === schedule.className &&
      student.section === schedule.section &&
      student.status === 'Active'
    );

    const existingMarks = this.markService.getMarksBySchedule(schedule.id);

    this.rows = classStudents.map(student => {
      const existing = existingMarks.find(
        mark => mark.studentId === student.id
      );

      return {
        student,
        obtainedMarks: existing ? existing.obtainedMarks : null,
        remarks: existing?.remarks ?? ''
      };
    });
  }

  saveMarks(): void {
    const schedule = this.selectedSchedule;

    if (!schedule) {
      this.errorMessage = 'Please select an examination schedule.';
      return;
    }

    if (this.rows.length === 0) {
      this.errorMessage = 'No active students found for this class and section.';
      return;
    }

    const invalidRow = this.rows.find(row =>
      row.obtainedMarks === null ||
      !Number.isFinite(row.obtainedMarks) ||
      row.obtainedMarks < 0 ||
      row.obtainedMarks > schedule.maxMarks
    );

    if (invalidRow) {
      this.errorMessage =
        `Enter valid marks between 0 and ${schedule.maxMarks} for every student.`;
      return;
    }

    const marks: ExamMark[] = this.rows.map(row => ({
      id: this.savedMarks.find(
        m => m.scheduleId === schedule.id &&
          m.studentId === row.student.id
      )?.id ?? Date.now() + row.student.id,
      examId: schedule.examId,
      scheduleId: schedule.id,
      studentId: row.student.id,
      obtainedMarks: row.obtainedMarks!,
      remarks: row.remarks.trim()
    }));

    this.isSaving = true;
    this.errorMessage = '';
    this.successMessage = '';

    try {
      this.markService.saveMarks(marks);
      this.savedMarks = this.markService.getMarksBySchedule(schedule.id)
        .concat(
          this.savedMarks.filter(m => m.scheduleId !== schedule.id)
        );

      this.successMessage = 'Student marks saved successfully.';
    } catch {
      this.errorMessage = 'Unable to save marks. Please try again.';
    } finally {
      this.isSaving = false;
    }
  }

  getPercentage(obtainedMarks: number, maxMarks: number): number {
    return maxMarks > 0 ? (obtainedMarks / maxMarks) * 100 : 0;
  }

  getGrade(percentage: number): string {
    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B';
    if (percentage >= 60) return 'C';
    if (percentage >= 50) return 'D';
    if (percentage >= 33) return 'E';
    return 'F';
  }

  getResult(obtainedMarks: number, passingMarks: number): 'Pass' | 'Fail' {
    return obtainedMarks >= passingMarks ? 'Pass' : 'Fail';
  }

  getStudentName(studentId: number): string {
    const student = this.students.find(s => s.id === studentId);
    return student
      ? `${student.firstName} ${student.lastName}`
      : 'Unknown Student';
  }

  getSubjectName(subjectId: number): string {
    return this.subjects.find(subject => subject.id === subjectId)?.subjectName
      ?? 'Unknown Subject';
  }

  get results(): ExamMark[] {
    if (!this.selectedSchedule) return [];

    return this.savedMarks.filter(
      mark => mark.scheduleId === this.selectedScheduleId
    );
  }

  retry(): void {
    this.loadData();
  }
}
