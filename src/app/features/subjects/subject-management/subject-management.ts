
import { CommonModule } from '@angular/common';
import {
  ChangeDetectorRef,
  Component,
  OnInit,
  inject
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

import { Subject } from '../../../Core/Models/subject.model';
import { SchoolClass } from '../../../Core/Models/school-class.model';
import { Teacher } from '../../../Core/Models/teacher.model';

import { SubjectService } from '../../../Core/Services/subject.service';
import { ClassService } from '../../../Core/Services/class.service';
import { TeacherService } from '../../../Core/Services/teacher.service';

@Component({
  selector: 'app-subject-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule
  ],
  templateUrl: './subject-management.html',
  styleUrl: './subject-management.scss'
})
export class SubjectManagementComponent implements OnInit {
  private subjectService = inject(SubjectService);
  private classService = inject(ClassService);
  private teacherService = inject(TeacherService);
  private changeDetectorRef = inject(ChangeDetectorRef);

  subjects: Subject[] = [];
  classes: SchoolClass[] = [];
  teachers: Teacher[] = [];

  searchTerm = '';
  selectedStatus = 'All';
  selectedClass = 'All';

  isLoading = true;
  errorMessage = '';

  isFormOpen = false;
  isEditMode = false;
  editingSubjectId: number | null = null;

  subjectTypes = ['Compulsory', 'Optional'];

  formData = this.getEmptyForm();

  ngOnInit(): void {
    this.loadData();
  }

  private getEmptyForm() {
    return {
      subjectCode: '',
      subjectName: '',
      description: '',
      className: '',
      section: '',
      teacherId: null as number | null,
      subjectType: 'Compulsory' as 'Compulsory' | 'Optional',
      weeklyPeriods: 5,
      status: 'Active' as 'Active' | 'Inactive'
    };
  }

  loadData(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.teacherService.getTeachers().subscribe({
      next: teacherResponse => {
        this.teachers = teacherResponse.teachers ?? [];

        this.classService.getClasses().subscribe({
          next: classResponse => {
            this.classes = (classResponse.classes ?? [])
              .filter(item => item.status === 'Active');

            this.subjectService.getSubjects().subscribe({
              next: subjectResponse => {
                this.subjects = subjectResponse.subjects ?? [];
                this.isLoading = false;
                this.changeDetectorRef.markForCheck();
              },
              error: () => this.showError('Unable to load subjects.')
            });
          },
          error: () => this.showError('Unable to load classes.')
        });
      },
      error: () => this.showError('Unable to load teachers.')
    });
  }

  private showError(message: string): void {
    this.errorMessage = message;
    this.isLoading = false;
    this.changeDetectorRef.markForCheck();
  }

  get filteredSubjects(): Subject[] {
    const search = this.searchTerm.trim().toLowerCase();

    return this.subjects.filter(subject => {
      const teacherName = this.getTeacherName(subject.teacherId);

      const matchesSearch =
        subject.subjectName.toLowerCase().includes(search) ||
        subject.subjectCode.toLowerCase().includes(search) ||
        subject.className.toLowerCase().includes(search) ||
        teacherName.toLowerCase().includes(search);

      const matchesStatus =
        this.selectedStatus === 'All' ||
        subject.status === this.selectedStatus;

      const matchesClass =
        this.selectedClass === 'All' ||
        subject.className === this.selectedClass;

      return matchesSearch && matchesStatus && matchesClass;
    });
  }

  get activeSubjectsCount(): number {
    return this.subjects.filter(
      subject => subject.status === 'Active'
    ).length;
  }

  get compulsorySubjectsCount(): number {
    return this.subjects.filter(
      subject => subject.subjectType === 'Compulsory'
    ).length;
  }

  get optionalSubjectsCount(): number {
    return this.subjects.filter(
      subject => subject.subjectType === 'Optional'
    ).length;
  }

  get totalWeeklyPeriods(): number {
    return this.subjects
      .filter(subject => subject.status === 'Active')
      .reduce(
        (total, subject) => total + subject.weeklyPeriods,
        0
      );
  }

  get classOptions(): string[] {
    return [...new Set(this.classes.map(item => item.className))];
  }

  get sectionsForSelectedClass(): string[] {
    if (!this.formData.className) return [];

    return this.classes
      .find(item => item.className === this.formData.className)
      ?.sections ?? [];
  }

  getTeacherName(teacherId: number | null): string {
    if (teacherId === null) return 'Not assigned';

    const teacher = this.teachers.find(
      item => item.id === teacherId
    );

    return teacher
      ? `${teacher.firstName} ${teacher.lastName}`
      : 'Not assigned';
  }

  openAddForm(): void {
    this.isEditMode = false;
    this.editingSubjectId = null;
    this.formData = this.getEmptyForm();

    const firstClass = this.classes[0];

    if (firstClass) {
      this.formData.className = firstClass.className;
      this.formData.section = firstClass.sections[0] ?? '';
    }

    this.isFormOpen = true;
  }

  openEditForm(subject: Subject): void {
    this.isEditMode = true;
    this.editingSubjectId = subject.id;

    this.formData = {
      subjectCode: subject.subjectCode,
      subjectName: subject.subjectName,
      description: subject.description,
      className: subject.className,
      section: subject.section,
      teacherId: subject.teacherId,
      subjectType: subject.subjectType,
      weeklyPeriods: subject.weeklyPeriods,
      status: subject.status
    };

    this.isFormOpen = true;
  }

  onClassChange(): void {
    const sections = this.sectionsForSelectedClass;

    if (!sections.includes(this.formData.section)) {
      this.formData.section = sections[0] ?? '';
    }
  }

  saveSubject(): void {
    const subjectCode = this.formData.subjectCode.trim().toUpperCase();
    const subjectName = this.formData.subjectName.trim();

    if (
      !subjectCode ||
      !subjectName ||
      !this.formData.className ||
      !this.formData.section
    ) {
      alert('Please complete all required fields.');
      return;
    }

    if (
      !Number.isInteger(this.formData.weeklyPeriods) ||
      this.formData.weeklyPeriods < 1 ||
      this.formData.weeklyPeriods > 40
    ) {
      alert('Weekly periods must be between 1 and 40.');
      return;
    }

    const classExists = this.classes.some(item =>
      item.className === this.formData.className &&
      item.sections.includes(this.formData.section)
    );

    if (!classExists) {
      alert('Please select a valid active class and section.');
      return;
    }

    const duplicateCode = this.subjects.some(subject =>
      subject.subjectCode.toLowerCase() === subjectCode.toLowerCase() &&
      subject.id !== this.editingSubjectId
    );

    if (duplicateCode) {
      alert('This subject code already exists.');
      return;
    }

    const duplicateAssignment = this.subjects.some(subject =>
      subject.subjectName.toLowerCase() === subjectName.toLowerCase() &&
      subject.className === this.formData.className &&
      subject.section === this.formData.section &&
      subject.id !== this.editingSubjectId
    );

    if (duplicateAssignment) {
      alert('This subject is already assigned to this class and section.');
      return;
    }

    const subjectData: Subject = {
      id: this.editingSubjectId ?? Date.now(),
      ...this.formData,
      subjectCode,
      subjectName,
      description: this.formData.description.trim()
    };

    if (this.isEditMode) {
      if (!this.subjectService.updateSubject(subjectData)) {
        alert('Unable to update subject.');
        return;
      }
    } else {
      this.subjectService.addSubject(subjectData);
    }

    this.subjects = this.subjectService.getSubjectsFromStore();
    this.closeForm();
  }

  viewSubject(subject: Subject): void {
    alert(
      `Subject: ${subject.subjectName}\n` +
      `Code: ${subject.subjectCode}\n` +
      `Class: ${subject.className} - ${subject.section}\n` +
      `Teacher: ${this.getTeacherName(subject.teacherId)}\n` +
      `Weekly periods: ${subject.weeklyPeriods}`
    );
  }

  deleteSubject(subject: Subject): void {
    const confirmed = window.confirm(
      `Delete ${subject.subjectName} from ${subject.className} - ${subject.section}?`
    );

    if (!confirmed) return;

    this.subjectService.deleteSubject(subject.id);
    this.subjects = this.subjectService.getSubjectsFromStore();
  }

  closeForm(): void {
    this.isFormOpen = false;
    this.editingSubjectId = null;
  }

  retry(): void {
    this.loadData();
  }
}
