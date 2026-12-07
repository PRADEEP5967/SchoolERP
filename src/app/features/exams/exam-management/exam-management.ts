import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

import { ExamService } from '../../../Core/Services/exam.service';
import { StudentService } from '../../../Core/Services/student.service';

import {
  Exam,
  ExamSubject,
  ExamResult,
  StudentMark
} from '../../../Core/Models/exam.model';

import { Student } from '../../../Core/Models/student.model';

@Component({
  selector: 'app-exam-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatIconModule,
    MatButtonModule
  ],
  templateUrl: './exam-management.html',
  styleUrl: './exam-management.scss'
})
export class ExamManagementComponent implements OnInit {

  private fb = inject(FormBuilder);
  private examService = inject(ExamService);
  private studentService = inject(StudentService);

  exams: Exam[] = [];
  students: Student[] = [];
  subjects: ExamSubject[] = [];
  marks: StudentMark[] = [];
  marksBySubject: Record<number, number | null> = {};

  selectedExamId: number | null = null;
  selectedStudentId: number | null = null;

  searchTerm = '';
  selectedClass = 'All';

  isLoading = false;
  errorMessage = '';
  successMessage = '';

  showExamForm = false;
  showMarksForm = false;

  examForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    className: ['', Validators.required],
    academicYear: ['2026-2027', Validators.required],
    startDate: ['', Validators.required],
    endDate: ['', Validators.required]
  });

  subjectForm = this.fb.group({
    name: ['', Validators.required],
    maxMarks: [100, [Validators.required, Validators.min(1)]],
    passingMarks: [35, [Validators.required, Validators.min(0)]]
  });

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {

    this.isLoading = true;

    this.examService.getExams().subscribe({
      next: response => {
        this.exams = response.exams;
        this.subjects = this.examService.getSubjects();
        this.marks = this.examService.getMarks();

        this.studentService.getStudents().subscribe({
          next: studentResponse => {
            this.students = studentResponse.students;
            this.isLoading = false;
          },
          error: () => {
            this.errorMessage = 'Unable to load students.';
            this.isLoading = false;
          }
        });
      },
      error: () => {
        this.errorMessage = 'Unable to load exams.';
        this.isLoading = false;
      }
    });
  }

  get classes(): string[] {
    return [...new Set(this.students.map(student => student.className))];
  }

  get selectedExam(): Exam | undefined {
    return this.exams.find(exam => exam.id === this.selectedExamId);
  }

  get examSubjects(): ExamSubject[] {
    return this.subjects.filter(
      subject => subject.id > 0
    );
  }

  get filteredStudents(): Student[] {

    const search = this.searchTerm.toLowerCase().trim();

    return this.students.filter(student => {

      const matchesSearch =
        !search ||
        `${student.firstName} ${student.lastName}`
          .toLowerCase().includes(search) ||
        student.admissionNumber.toLowerCase().includes(search);

      const matchesClass =
        this.selectedClass === 'All' ||
        student.className === this.selectedClass;

      return matchesSearch && matchesClass;
    });
  }

  openExamForm(): void {
    this.showExamForm = true;
    this.successMessage = '';
    this.errorMessage = '';
  }

  closeExamForm(): void {
    this.showExamForm = false;
    this.examForm.reset({
      name: '',
      className: '',
      academicYear: '2026-2027',
      startDate: '',
      endDate: ''
    });
  }

  saveExam(): void {

    if (this.examForm.invalid) {
      this.examForm.markAllAsTouched();
      return;
    }

    const value = this.examForm.getRawValue();

    if (value.endDate! < value.startDate!) {
      this.errorMessage = 'End date cannot be before start date.';
      return;
    }

    const exam: Exam = {
      id: Date.now(),
      name: value.name!,
      className: value.className!,
      academicYear: value.academicYear!,
      startDate: value.startDate!,
      endDate: value.endDate!,
      status: 'Upcoming'
    };

    this.examService.addExam(exam);
    this.exams = [exam, ...this.exams];

    this.closeExamForm();
    this.successMessage = 'Exam created successfully!';
  }

  selectExam(examId: number): void {
    this.selectedExamId = examId;
    this.successMessage = '';
    this.errorMessage = '';
  }

  addSubject(): void {

    if (!this.subjectForm.valid || !this.selectedExamId) {
      this.subjectForm.markAllAsTouched();
      return;
    }

    const value = this.subjectForm.getRawValue();
    const name = value.name!.trim();

    if (value.passingMarks! > value.maxMarks!) {
      this.errorMessage = 'Passing marks cannot exceed maximum marks.';
      return;
    }

    const duplicate = this.subjects.some(
      subject =>
        subject.name.toLowerCase() === name.toLowerCase()
    );

    if (duplicate) {
      this.errorMessage = 'This subject already exists.';
      return;
    }

    const subject: ExamSubject = {
      id: Date.now(),
      name,
      maxMarks: value.maxMarks!,
      passingMarks: value.passingMarks!
    };

    this.subjects = [...this.subjects, subject];
    this.examService.saveSubjects(this.subjects);

    this.subjectForm.reset({
      name: '',
      maxMarks: 100,
      passingMarks: 35
    });

    this.successMessage = 'Subject added successfully!';
  }

  openMarksForm(student: Student): void {

    if (!this.selectedExamId) {
      this.errorMessage = 'Please select an exam first.';
      return;
    }

    this.selectedStudentId = student.id;
    this.showMarksForm = true;
    const existingMark = this.existingMark;
    this.marksBySubject = {};

    this.examSubjects.forEach(subject => {
      this.marksBySubject[subject.id] =
        existingMark?.subjectMarks.find(
          mark => mark.subjectId === subject.id
        )?.obtainedMarks ?? null;
    });

    this.errorMessage = '';
    this.successMessage = '';
  }

  get selectedStudent(): Student | undefined {
    return this.students.find(
      student => student.id === this.selectedStudentId
    );
  }

  get existingMark(): StudentMark | undefined {
    return this.marks.find(
      mark =>
        mark.examId === this.selectedExamId &&
        mark.studentId === this.selectedStudentId
    );
  }

  saveStudentMarks(): void {

    const student = this.selectedStudent;
    const exam = this.selectedExam;

    if (!student || !exam || !this.selectedExamId) {
      return;
    }

    const subjectMarks: StudentMark['subjectMarks'] = [];

    for (const subject of this.examSubjects) {
      const obtainedMarks = this.marksBySubject[subject.id];

      if (obtainedMarks === null || obtainedMarks === undefined) {
        this.errorMessage = 'Enter marks for every subject.';
        return;
      }

      subjectMarks.push({
        subjectId: subject.id,
        subjectName: subject.name,
        obtainedMarks,
        maxMarks: subject.maxMarks
      });
    }

    const invalidMarks = subjectMarks.some(mark =>
      !Number.isFinite(mark.obtainedMarks) ||
      mark.obtainedMarks < 0 ||
      mark.obtainedMarks > mark.maxMarks
    );

    if (invalidMarks) {
      this.errorMessage = 'Marks must be between zero and maximum marks.';
      return;
    }

    const mark: StudentMark = {
      id: this.existingMark?.id ?? Date.now(),
      examId: exam.id,
      studentId: student.id,
      admissionNumber: student.admissionNumber,
      studentName: `${student.firstName} ${student.lastName}`,
      className: student.className,
      section: student.section,
      subjectMarks
    };

    this.examService.saveMarks(mark);
    this.marks = this.examService.getMarks();

    this.showMarksForm = false;
    this.successMessage = 'Student marks saved successfully!';
    this.errorMessage = '';
  }

  get results(): ExamResult[] {

    return this.marks
      .filter(mark => mark.examId === this.selectedExamId)
      .map(student => {

        const totalObtained = student.subjectMarks.reduce(
          (sum, subject) => sum + subject.obtainedMarks,
          0
        );

        const totalMaximum = student.subjectMarks.reduce(
          (sum, subject) => sum + subject.maxMarks,
          0
        );

        const percentage = totalMaximum > 0
          ? (totalObtained / totalMaximum) * 100
          : 0;

        const failedSubject = student.subjectMarks.some(subject => {
          const examSubject = this.subjects.find(
            item => item.name === subject.subjectName
          );

          return examSubject
            ? subject.obtainedMarks < examSubject.passingMarks
            : false;
        });

        const passed = !failedSubject;

        return {
          student,
          totalObtained,
          totalMaximum,
          percentage: Number(percentage.toFixed(2)),
          grade: this.getGrade(percentage),
          result: passed ? 'Pass' : 'Fail'
        };
      });
  }

  getGrade(percentage: number): string {

    if (percentage >= 90) return 'A+';
    if (percentage >= 80) return 'A';
    if (percentage >= 70) return 'B';
    if (percentage >= 60) return 'C';
    if (percentage >= 50) return 'D';
    if (percentage >= 35) return 'E';

    return 'F';
  }

  get averagePercentage(): number {

    if (!this.results.length) return 0;

    const total = this.results.reduce(
      (sum, result) => sum + result.percentage,
      0
    );

    return Number((total / this.results.length).toFixed(2));
  }

  get passedCount(): number {
    return this.results.filter(result => result.result === 'Pass').length;
  }

  get failedCount(): number {
    return this.results.filter(result => result.result === 'Fail').length;
  }
}
