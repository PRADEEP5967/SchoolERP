
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

import { Parent, ParentRelationship, ParentStatus } from '../../../Core/Models/parent.model';
import { Student } from '../../../Core/Models/student.model';
import { ParentService } from '../../../Core/Services/parent.service';
import { StudentService } from '../../../Core/Services/student.service';

@Component({
  selector: 'app-parent-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatIconModule,
    MatButtonModule
  ],
  templateUrl: './parent-management.html',
  styleUrl: './parent-management.scss'
})
export class ParentManagementComponent implements OnInit {
  private parentService = inject(ParentService);
  private studentService = inject(StudentService);

  parents: Parent[] = [];
  students: Student[] = [];

  searchTerm = '';
  selectedStatus = 'All';

  isLoading = true;
  errorMessage = '';

  isFormOpen = false;
  isEditMode = false;
  editingParentId: number | null = null;

  relationships: ParentRelationship[] = [
    'Father',
    'Mother',
    'Guardian',
    'Other'
  ];

  formData = this.getEmptyForm();

  ngOnInit(): void {
    this.loadData();
  }

  private getEmptyForm() {
    return {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      alternatePhone: '',
      occupation: '',
      relationship: 'Father' as ParentRelationship,
      studentIds: [] as number[],
      address: '',
      status: 'Active' as ParentStatus
    };
  }

  loadData(): void {
    this.isLoading = true;
    this.errorMessage = '';

    // Load students first so parent-child names can be displayed.
    this.studentService.getStudents().subscribe({
      next: response => {
        this.students = response.students ?? [];
        this.loadParents();
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Unable to load students. Please try again.';
      }
    });
  }

  private loadParents(): void {
    this.parentService.getParents().subscribe({
      next: response => {
        this.parents = response.parents ?? [];
        this.isLoading = false;
      },
      error: () => {
        this.isLoading = false;
        this.errorMessage = 'Unable to load parent records.';
      }
    });
  }

  get filteredParents(): Parent[] {
    const search = this.searchTerm.trim().toLowerCase();

    return this.parents.filter(parent => {
      const matchesSearch =
        `${parent.firstName} ${parent.lastName}`.toLowerCase().includes(search) ||
        parent.email.toLowerCase().includes(search) ||
        parent.phone.includes(search) ||
        parent.parentCode.toLowerCase().includes(search);

      const matchesStatus =
        this.selectedStatus === 'All' ||
        parent.status === this.selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }

  get activeParentsCount(): number {
    return this.parents.filter(parent => parent.status === 'Active').length;
  }

  get inactiveParentsCount(): number {
    return this.parents.filter(parent => parent.status === 'Inactive').length;
  }

  get linkedStudentsCount(): number {
    return this.parents.reduce(
      (total, parent) => total + parent.studentIds.length,
      0
    );
  }

  getStudentName(studentId: number): string {
    const student = this.students.find(item => item.id === studentId);

    return student
      ? `${student.firstName} ${student.lastName}`
      : 'Student not found';
  }

  openAddForm(): void {
    this.isEditMode = false;
    this.editingParentId = null;
    this.formData = this.getEmptyForm();
    this.isFormOpen = true;
  }

  openEditForm(parent: Parent): void {
    this.isEditMode = true;
    this.editingParentId = parent.id;

    this.formData = {
      firstName: parent.firstName,
      lastName: parent.lastName,
      email: parent.email,
      phone: parent.phone,
      alternatePhone: parent.alternatePhone ?? '',
      occupation: parent.occupation ?? '',
      relationship: parent.relationship,
      studentIds: [...parent.studentIds],
      address: parent.address,
      status: parent.status
    };

    this.isFormOpen = true;
  }

  toggleStudent(studentId: number, checked: boolean): void {
    if (checked) {
      if (!this.formData.studentIds.includes(studentId)) {
        this.formData.studentIds = [
          ...this.formData.studentIds,
          studentId
        ];
      }
    } else {
      this.formData.studentIds =
        this.formData.studentIds.filter(id => id !== studentId);
    }
  }

  isStudentSelected(studentId: number): boolean {
    return this.formData.studentIds.includes(studentId);
  }

  saveParent(): void {
    const firstName = this.formData.firstName.trim();
    const lastName = this.formData.lastName.trim();
    const email = this.formData.email.trim();
    const phone = this.formData.phone.trim();

    if (!firstName || !lastName || !email || !phone || !this.formData.address.trim()) {
      alert('Please fill in all required fields.');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      alert('Please enter a valid email address.');
      return;
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      alert('Please enter a valid 10-digit Indian mobile number.');
      return;
    }

    if (
      this.formData.alternatePhone &&
      !/^[6-9]\d{9}$/.test(this.formData.alternatePhone)
    ) {
      alert('Please enter a valid alternate mobile number.');
      return;
    }

    const validStudentIds = this.formData.studentIds.filter(id =>
      this.students.some(student => student.id === id)
    );

    const parentData: Parent = {
      id: this.editingParentId ?? Date.now(),
      parentCode: this.isEditMode
        ? this.parents.find(p => p.id === this.editingParentId)?.parentCode ?? ''
        : `PAR-${Date.now().toString().slice(-6)}`,
      ...this.formData,
      firstName,
      lastName,
      email,
      phone,
      alternatePhone: this.formData.alternatePhone.trim(),
      occupation: this.formData.occupation.trim(),
      address: this.formData.address.trim(),
      studentIds: [...new Set(validStudentIds)]
    };

    if (this.isEditMode) {
      const updated = this.parentService.updateParent(parentData);

      if (!updated) {
        alert('Parent record could not be updated.');
        return;
      }
    } else {
      this.parentService.addParent(parentData);
    }

    this.parents = this.parentService.getParentsFromStore();
    this.closeForm();
  }

  viewParent(parent: Parent): void {
    const children = parent.studentIds
      .map(id => this.getStudentName(id))
      .join(', ') || 'No students linked';

    alert(
      `Parent: ${parent.firstName} ${parent.lastName}\n` +
      `Code: ${parent.parentCode}\n` +
      `Phone: ${parent.phone}\n` +
      `Email: ${parent.email}\n` +
      `Children: ${children}`
    );
  }

  deleteParent(parent: Parent): void {
    const confirmed = window.confirm(
      `Delete parent ${parent.firstName} ${parent.lastName}?`
    );

    if (!confirmed) return;

    this.parentService.deleteParent(parent.id);
    this.parents = this.parentService.getParentsFromStore();
  }

  closeForm(): void {
    this.isFormOpen = false;
    this.editingParentId = null;
  }

  retry(): void {
    this.loadData();
  }
}
