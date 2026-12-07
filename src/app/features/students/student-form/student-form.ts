import { Component, inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

import { StudentService } from '../../../Core/Services/student.service';
import { Student } from '../../../Core/Models/student.model';

@Component({
  selector: 'app-student-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule,
    MatButtonModule
  ],
  templateUrl: './student-form.html',
  styleUrl: './student-form.scss',
})
export class StudentFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private studentService = inject(StudentService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  isEditMode = false;
  studentId: number | null = null;
  isSubmitted = false;

  studentForm = this.fb.group({
    firstName: [
      '',
      [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(50)
      ]
    ],
    lastName: [
      '',
      [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(50)
      ]
    ],
    email: [
      '',
      [
        Validators.required,
        Validators.email
      ]
    ],
    phone: [
      '',
      [
        Validators.required,
        Validators.pattern(/^[6-9]\d{9}$/)
      ]
    ],
    gender: ['', Validators.required],
    className: ['', Validators.required],
    section: ['', Validators.required],
    admissionDate: [
      new Date().toISOString().substring(0, 10),
      Validators.required
    ],
    status: ['Active', Validators.required]
  });

  get f() {
    return this.studentForm.controls;
  }

 ngOnInit(): void {
  const idParam = this.route.snapshot.paramMap.get('id');

  this.studentService.getStudents().subscribe({
    next: () => {

      if (!idParam) {
        return; // Add Student mode
      }

      const id = Number(idParam);

      if (!Number.isInteger(id) || id <= 0) {
        this.router.navigate(['/students']);
        return;
      }

      const student = this.studentService.getStudentById(id);

      if (!student) {
        this.router.navigate(['/students']);
        return;
      }

      this.studentId = id;
      this.isEditMode = true;

      this.studentForm.patchValue({
        firstName: student.firstName,
        lastName: student.lastName,
        email: student.email,
        phone: student.phone,
        gender: student.gender,
        className: student.className,
        section: student.section,
        admissionDate: student.admissionDate,
        status: student.status
      });
    },

    error: error => {
      console.error('Unable to load student:', error);
      this.router.navigate(['/students']);
    }
  });
}


  saveStudent(): void {
    this.isSubmitted = true;

    if (this.studentForm.invalid) {
      this.studentForm.markAllAsTouched();
      return;
    }

    const formValue = this.studentForm.getRawValue();

    // EDIT MODE
    if (this.isEditMode && this.studentId !== null) {
      const existingStudent =
        this.studentService.getStudentById(this.studentId);

      if (!existingStudent) {
        this.router.navigate(['/students']);
        return;
      }

      const updatedStudent: Student = {
        ...existingStudent,
        firstName: formValue.firstName!,
        lastName: formValue.lastName!,
        email: formValue.email!,
        phone: formValue.phone!,
        gender: formValue.gender as Student['gender'],
        className: formValue.className!,
        section: formValue.section!,
        admissionDate: formValue.admissionDate!,
        status: formValue.status as Student['status']
      };

      const updated =
        this.studentService.updateStudent(updatedStudent);

      if (updated) {
        this.router.navigate(['/students']);
      }

      return;
    }

    // ADD MODE
    const id = Date.now();

    const newStudent: Student = {
      id,
      admissionNumber:
        `ADM${new Date().getFullYear()}${String(id).slice(-4)}`,
      firstName: formValue.firstName!,
      lastName: formValue.lastName!,
      email: formValue.email!,
      phone: formValue.phone!,
      gender: formValue.gender as Student['gender'],
      className: formValue.className!,
      section: formValue.section!,
      admissionDate: formValue.admissionDate!,
      status: formValue.status as Student['status']
    };

    this.studentService.addStudent(newStudent);
    this.router.navigate(['/students']);
  }


  cancel(): void {
    this.router.navigate(['/students']);
  }
}
