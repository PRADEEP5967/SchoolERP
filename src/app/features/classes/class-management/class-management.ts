import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

import { ClassService } from '../../../Core/Services/class.service';
import { SchoolClass } from '../../../Core/Models/school-class.model';

@Component({
  selector: 'app-class-management',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatIconModule,
    MatButtonModule
  ],
  templateUrl: './class-management.html',
  styleUrl: './class-management.scss'
})
export class ClassManagementComponent implements OnInit {

  private fb = inject(FormBuilder);
  private classService = inject(ClassService);

  classes: SchoolClass[] = [];

  isLoading = false;
  errorMessage = '';
  isFormVisible = false;
  isEditMode = false;
  editingId: number | null = null;

  classForm = this.fb.group({
    className: ['', [
      Validators.required,
      Validators.minLength(2)
    ]],
    classTeacher: ['', Validators.required],
    capacity: [40, [
      Validators.required,
      Validators.min(1),
      Validators.max(200)
    ]],
    sections: ['A, B', Validators.required],
    status: ['Active' as 'Active' | 'Inactive', Validators.required]
  });

  ngOnInit(): void {
    this.loadClasses();
  }

  loadClasses(): void {

    this.isLoading = true;
    this.errorMessage = '';

    this.classService.getClasses().subscribe({
      next: () => {
        this.classService.getClassesFromStore().subscribe({
          next: classes => {
            this.classes = classes;
            this.isLoading = false;
          }
        });
      },
      error: error => {
        console.error('Class loading error:', error);
        this.errorMessage = 'Unable to load classes.';
        this.isLoading = false;
      }
    });
  }

  openAddForm(): void {
    this.isEditMode = false;
    this.editingId = null;
    this.classForm.reset({
      className: '',
      classTeacher: '',
      capacity: 40,
      sections: 'A, B',
      status: 'Active'
    });

    this.isFormVisible = true;
  }

  openEditForm(schoolClass: SchoolClass): void {

    this.isEditMode = true;
    this.editingId = schoolClass.id;

    this.classForm.patchValue({
      className: schoolClass.className,
      classTeacher: schoolClass.classTeacher,
      capacity: schoolClass.capacity,
      sections: schoolClass.sections.join(', '),
      status: schoolClass.status
    });

    this.isFormVisible = true;
  }

  saveClass(): void {

    if (this.classForm.invalid) {
      this.classForm.markAllAsTouched();
      return;
    }

    const formValue = this.classForm.getRawValue();

    const sections = (formValue.sections ?? '')
      .split(',')
      .map(section => section.trim().toUpperCase())
      .filter((section, index, array) =>
        section.length > 0 && array.indexOf(section) === index
      );

    if (sections.length === 0) {
      this.classForm.controls.sections.setErrors({ required: true });
      return;
    }

    const schoolClass: SchoolClass = {
      id: this.editingId ?? Date.now(),
      className: formValue.className!.trim(),
      classTeacher: formValue.classTeacher!.trim(),
      capacity: Number(formValue.capacity),
      sections,
      status: formValue.status!
    };

    if (this.isEditMode) {
      this.classService.updateClass(schoolClass);
    } else {
      this.classService.addClass(schoolClass);
    }

    this.closeForm();
  }

  deleteClass(id: number): void {

    const confirmed = window.confirm(
      'Are you sure you want to delete this class?'
    );

    if (!confirmed) {
      return;
    }

    this.classService.deleteClass(id);
  }

  closeForm(): void {
    this.isFormVisible = false;
    this.classForm.reset();
    this.editingId = null;
    this.isEditMode = false;
  }

  get totalClasses(): number {
    return this.classes.length;
  }

  get activeClasses(): number {
    return this.classes.filter(
      item => item.status === 'Active'
    ).length;
  }

  get totalSections(): number {
    return this.classes.reduce(
      (total, item) => total + item.sections.length,
      0
    );
  }
}
