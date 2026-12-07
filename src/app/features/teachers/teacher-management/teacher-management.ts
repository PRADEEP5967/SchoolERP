import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  NgModel,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { TeacherService } from '../../../Core/Services/teacher.service';
import {
  Teacher,
  TeacherStatus
} from '../../../Core/Models/teacher.model';
import { validateStandardSchema } from '@angular/forms/signals';

@Component({
  selector: 'app-teacher-management',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule,
    MatButtonModule,
    FormsModule

  ],
  templateUrl: './teacher-management.html',
  styleUrl: './teacher-management.scss'
})
export class TeacherManagementComponent implements OnInit {

  private fb = inject(FormBuilder);
  private teacherService = inject(TeacherService);

  teachers: Teacher[] = [];

  isLoading = false;
  errorMessage = '';
  isFormVisible = false;
  isEditMode = false;
  editingId: number | null = null;

  searchTerm = '';

  teacherForm = this.fb.group({
    employeeId: ['', Validators.required],
    firstName: ['', [
      Validators.required,
      Validators.minLength(2)
    ]],
    lastName: ['', [
      Validators.required,
      Validators.minLength(2)
    ]],
    email: ['', [
      Validators.required,
      Validators.email
    ]],
    phone: ['', [
      Validators.required,
      Validators.pattern(/^[6-9]\d{9}$/)
    ]],
    gender: ['Male' as 'Male' | 'Female' | 'Other', Validators.required],
    qualification: ['', Validators.required],
    subject: ['', Validators.required],
    assignedClass: ['', Validators.required],
    joiningDate: ['', Validators.required],
    status: ['Active' as TeacherStatus, Validators.required]
  });

  ngOnInit(): void {
    this.loadTeachers();
  }

  loadTeachers(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.teacherService.getTeachers().subscribe({
      next: () => {
        this.teacherService.getTeachersFromStore().subscribe({
          next: teachers => {
            this.teachers = teachers;
            this.isLoading = false;
          }
        });
      },
      error: error => {
        console.error('Teacher loading error:', error);
        this.errorMessage = 'Unable to load teacher records.';
        this.isLoading = false;
      }
    });
  }

  get filteredTeachers(): Teacher[] {

    const search = this.searchTerm.trim().toLowerCase();

    if (!search) {
      return this.teachers;
    }

    return this.teachers.filter(teacher =>
      `${teacher.firstName} ${teacher.lastName}`
        .toLowerCase().includes(search) ||
      teacher.employeeId.toLowerCase().includes(search) ||
      teacher.email.toLowerCase().includes(search) ||
      teacher.subject.toLowerCase().includes(search)
    );
  }

  openAddForm(): void {

    this.isEditMode = false;
    this.editingId = null;

    this.teacherForm.reset({
      employeeId: '',
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      gender: 'Male',
      qualification: '',
      subject: '',
      assignedClass: '',
      joiningDate: '',
      status: 'Active'
    });

    this.isFormVisible = true;
  }

  openEditForm(teacher: Teacher): void {

    this.isEditMode = true;
    this.editingId = teacher.id;

    this.teacherForm.patchValue({
      employeeId: teacher.employeeId,
      firstName: teacher.firstName,
      lastName: teacher.lastName,
      email: teacher.email,
      phone: teacher.phone,
      gender: teacher.gender,
      qualification: teacher.qualification,
      subject: teacher.subject,
      assignedClass: teacher.assignedClass,
      joiningDate: teacher.joiningDate,
      status: teacher.status
    });

    this.isFormVisible = true;
  }

  saveTeacher(): void {

    if (this.teacherForm.invalid) {
      this.teacherForm.markAllAsTouched();
      return;
    }

    const value = this.teacherForm.getRawValue();

    const teacher: Teacher = {
      id: this.editingId ?? Date.now(),
      employeeId: value.employeeId!.trim(),
      firstName: value.firstName!.trim(),
      lastName: value.lastName!.trim(),
      email: value.email!.trim().toLowerCase(),
      phone: value.phone!,
      gender: value.gender!,
      qualification: value.qualification!.trim(),
      subject: value.subject!.trim(),
      assignedClass: value.assignedClass!.trim(),
      joiningDate: value.joiningDate!,
      status: value.status!
    };

    if (this.isEditMode) {
      this.teacherService.updateTeacher(teacher);
    } else {
      this.teacherService.addTeacher(teacher);
    }

    this.closeForm();
  }

  viewTeacher(teacher: Teacher): void {
    window.alert(
      `Teacher: ${teacher.firstName} ${teacher.lastName}\n` +
      `Employee ID: ${teacher.employeeId}\n` +
      `Subject: ${teacher.subject}\n` +
      `Class: ${teacher.assignedClass}\n` +
      `Email: ${teacher.email}\n` +
      `Phone: ${teacher.phone}`
    );
  }

  deleteTeacher(id: number): void {

    const confirmed = window.confirm(
      'Are you sure you want to delete this teacher?'
    );

    if (!confirmed) {
      return;
    }

    this.teacherService.deleteTeacher(id);
  }

  closeForm(): void {
    this.isFormVisible = false;
    this.editingId = null;
    this.isEditMode = false;
    this.teacherForm.reset();
  }

  get totalTeachers(): number {
    return this.teachers.length;
  }

  get activeTeachers(): number {
    return this.teachers.filter(
      teacher => teacher.status === 'Active'
    ).length;
  }

  get inactiveTeachers(): number {
    return this.teachers.filter(
      teacher => teacher.status === 'Inactive'
    ).length;
  }
}
