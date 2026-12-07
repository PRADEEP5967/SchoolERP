
import {
  ChangeDetectorRef,
  Component,
  DestroyRef,
  OnInit,
  inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import { StudentService } from '../../../Core/Services/student.service';
import { Student } from '../../../Core/Models/student.model';
import { Router } from '@angular/router';
import { RouterLink } from '@angular/router';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { ConfirmDialogComponent } from '../../../shared/confirm-dialog/confirm-dialog';

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [
    CommonModule,
    MatIconModule,
    MatButtonModule,
    RouterLink,
    MatDialogModule
  ],
  templateUrl: './student-list.html',
  styleUrl: './student-list.scss',
})
export class StudentListComponent implements OnInit {
  private router = inject(Router);
  private dialog = inject(MatDialog);

  private studentService = inject(StudentService);
  private changeDetectorRef = inject(ChangeDetectorRef);
  private destroyRef = inject(DestroyRef);

  students: Student[] = [];

  isLoading = true;
  errorMessage = '';

  searchText = '';
  selectedClass = 'All';
  selectedStatus = 'All';

  currentPage = 1;
  pageSize = 5;

  ngOnInit(): void {
    this.studentService.getStudentsFromStore()
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe(students => {
        this.students = students;
        this.changeDetectorRef.markForCheck();
      });

    this.loadStudents();
  }


loadStudents(): void {
  this.isLoading = true;
  this.errorMessage = '';

  this.studentService.getStudents().subscribe({
    next: () => {
      this.studentService.getStudentsFromStore().subscribe({
        next: students => {
          this.students = students;
          this.isLoading = false;
        }
      });
    },
    error: error => {
      console.error('Student loading error:', error);
      this.errorMessage = 'Unable to load student records.';
      this.isLoading = false;
    }
  });
}


  get filteredStudents(): Student[] {
    const search = this.searchText.trim().toLowerCase();

    return this.students.filter(student => {
      const fullName =
        `${student.firstName} ${student.lastName}`.toLowerCase();

      const matchesSearch =
        !search ||
        fullName.includes(search) ||
        student.admissionNumber.toLowerCase().includes(search) ||
        student.email.toLowerCase().includes(search);

      const matchesClass =
        this.selectedClass === 'All' ||
        student.className === this.selectedClass;

      const matchesStatus =
        this.selectedStatus === 'All' ||
        student.status === this.selectedStatus;

      return matchesSearch && matchesClass && matchesStatus;
    });
  }

  get paginatedStudents(): Student[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;

    return this.filteredStudents.slice(
      startIndex,
      startIndex + this.pageSize
    );
  }

  get totalPages(): number {
    return Math.max(
      1,
      Math.ceil(this.filteredStudents.length / this.pageSize)
    );
  }

  get startRecord(): number {
    return this.filteredStudents.length === 0
      ? 0
      : (this.currentPage - 1) * this.pageSize + 1;
  }

  get endRecord(): number {
    return Math.min(
      this.currentPage * this.pageSize,
      this.filteredStudents.length
    );
  }

  get classes(): string[] {
    return [...new Set(this.students.map(student => student.className))];
  }

  onSearch(value: string): void {
    this.searchText = value;
    this.currentPage = 1;
  }

  onClassChange(value: string): void {
    this.selectedClass = value;
    this.currentPage = 1;
  }

  onStatusChange(value: string): void {
    this.selectedStatus = value;
    this.currentPage = 1;
  }

  previousPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  retry(): void {
    this.loadStudents();
  }

viewStudent(id: number): void {
  this.router.navigate(['/students/view', id]);
}

editStudent(id: number): void {
  this.router.navigate(['/students/edit', id]);
}

deleteStudent(id: number): void {

  const dialogRef = this.dialog.open(ConfirmDialogComponent, {
    width: '420px',
    maxWidth: '95vw',
    disableClose: true,
    data: {
      title: 'Delete Student?',
      message: 'Are you sure you want to delete this student? This action cannot be undone.',
      confirmText: 'Delete',
      cancelText: 'Cancel'
    }
  });

  dialogRef.afterClosed().subscribe(confirmed => {

    if (confirmed !== true) {
      return;
    }

    const deleted = this.studentService.deleteStudent(id);

    if (deleted) {
      const totalPages = Math.max(
        1,
        Math.ceil(this.filteredStudents.length / this.pageSize)
      );

      if (this.currentPage > totalPages) {
        this.currentPage = totalPages;
      }
    }

  });

  const deleted = this.studentService.deleteStudent(id);

  if (deleted) {
    const totalPages = Math.max(
      1,
      Math.ceil(this.filteredStudents.length / this.pageSize)
    );

    if (this.currentPage > totalPages) {
      this.currentPage = totalPages;
    }
  }
}
}
