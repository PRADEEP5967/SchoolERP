
import { CommonModule } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { LibraryService } from '../../../Core/Services/library.service';
import { StudentService } from '../../../Core/Services/student.service';

import {
  LibraryBook,
  BookIssue
} from '../../../Core/Models/library.model';

import { Student } from '../../../Core/Models/student.model';

@Component({
  selector: 'app-library-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './library-management.html',
  styleUrl: './library-management.scss'
})
export class LibraryManagementComponent implements OnInit {
  private libraryService = inject(LibraryService);
  private studentService = inject(StudentService);

  books: LibraryBook[] = [];
  issues: BookIssue[] = [];
  students: Student[] = [];

  isLoading = true;
  errorMessage = '';

  activeTab: 'books' | 'issues' = 'books';

  searchText = '';
  categoryFilter = 'All';
  bookStatusFilter = 'All';
  issueStatusFilter = 'All';

  isBookFormOpen = false;
  isIssueFormOpen = false;
  isEditMode = false;
  editingBookId: number | null = null;

  bookError = '';
  issueError = '';

  bookForm = this.getEmptyBookForm();

  issueForm = {
    bookId: 0,
    studentId: 0,
    issueDate: this.getToday(),
    dueDate: this.getDateAfterDays(14)
  };

  ngOnInit(): void {
    this.loadData();
  }

  private getEmptyBookForm() {
    return {
      isbn: '',
      title: '',
      author: '',
      category: 'Programming',
      publisher: '',
      totalCopies: 1,
      shelfNumber: '',
      status: 'Active' as 'Active' | 'Inactive'
    };
  }

  private getToday(): string {
    const today = new Date();

    return [
      today.getFullYear(),
      String(today.getMonth() + 1).padStart(2, '0'),
      String(today.getDate()).padStart(2, '0')
    ].join('-');
  }

  private getDateAfterDays(days: number): string {
    const date = new Date();
    date.setDate(date.getDate() + days);

    return [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0')
    ].join('-');
  }

  loadData(): void {
    this.isLoading = true;
    this.errorMessage = '';

    this.studentService.getStudents().subscribe({
      next: response => {
        this.students = response.students ?? [];

        this.libraryService.getLibrary().subscribe({
          next: response => {
            this.books = response.books;
            this.issues = response.issues;
            this.isLoading = false;
          },
          error: () => {
            this.errorMessage = 'Unable to load library data.';
            this.isLoading = false;
          }
        });
      },
      error: () => {
        this.errorMessage = 'Unable to load students. Please try again.';
        this.isLoading = false;
      }
    });
  }

  setTab(tab: 'books' | 'issues'): void {
    this.activeTab = tab;
  }

  get categories(): string[] {
    return [...new Set(this.books.map(book => book.category))]
      .sort((a, b) => a.localeCompare(b));
  }

  get filteredBooks(): LibraryBook[] {
    const search = this.searchText.trim().toLowerCase();

    return this.books.filter(book => {
      const matchesSearch =
        !search ||
        book.title.toLowerCase().includes(search) ||
        book.author.toLowerCase().includes(search) ||
        book.isbn.toLowerCase().includes(search);

      const matchesCategory =
        this.categoryFilter === 'All' ||
        book.category === this.categoryFilter;

      const matchesStatus =
        this.bookStatusFilter === 'All' ||
        book.status === this.bookStatusFilter;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }

  get filteredIssues(): BookIssue[] {
    return this.issues.filter(issue => {
      const status = this.getIssueStatus(issue);

      return this.issueStatusFilter === 'All' ||
        status === this.issueStatusFilter;
    });
  }

  get totalBooks(): number {
    return this.books.reduce((sum, book) => sum + book.totalCopies, 0);
  }

  get availableBooks(): number {
    return this.books.reduce((sum, book) => sum + book.availableCopies, 0);
  }

  get issuedBooks(): number {
    return this.issues.filter(issue => issue.status === 'Issued').length;
  }

  get overdueBooks(): number {
    return this.issues.filter(
      issue => this.getIssueStatus(issue) === 'Overdue'
    ).length;
  }

  getIssueStatus(issue: BookIssue): 'Issued' | 'Returned' | 'Overdue' {
    if (issue.status === 'Returned') return 'Returned';

    return issue.dueDate < this.getToday() ? 'Overdue' : 'Issued';
  }

  getBookName(bookId: number): string {
    return this.books.find(book => book.id === bookId)?.title ?? 'Unknown book';
  }

  getStudentName(studentId: number): string {
    const student = this.students.find(item => item.id === studentId);

    return student
      ? `${student.firstName} ${student.lastName}`
      : 'Unknown student';
  }

  openAddBookForm(): void {
    this.isEditMode = false;
    this.editingBookId = null;
    this.bookForm = this.getEmptyBookForm();
    this.bookError = '';
    this.isBookFormOpen = true;
  }

  openEditBookForm(book: LibraryBook): void {
    this.isEditMode = true;
    this.editingBookId = book.id;

    this.bookForm = {
      isbn: book.isbn,
      title: book.title,
      author: book.author,
      category: book.category,
      publisher: book.publisher,
      totalCopies: book.totalCopies,
      shelfNumber: book.shelfNumber,
      status: book.status
    };

    this.bookError = '';
    this.isBookFormOpen = true;
  }

  saveBook(): void {
    this.bookError = '';

    const isbn = this.bookForm.isbn.trim();
    const title = this.bookForm.title.trim();
    const author = this.bookForm.author.trim();

    if (
      !isbn ||
      !title ||
      !author ||
      !this.bookForm.shelfNumber.trim() ||
      !Number.isInteger(this.bookForm.totalCopies) ||
      this.bookForm.totalCopies < 1
    ) {
      this.bookError = 'Enter valid book details and at least one copy.';
      return;
    }

    const duplicateIsbn = this.books.some(book =>
      book.isbn.toLowerCase() === isbn.toLowerCase() &&
      book.id !== this.editingBookId
    );

    if (duplicateIsbn) {
      this.bookError = 'This ISBN already exists.';
      return;
    }

    if (this.isEditMode && this.editingBookId !== null) {
      const existing = this.books.find(
        book => book.id === this.editingBookId
      );

      if (!existing) return;

      const updated: LibraryBook = {
        ...existing,
        ...this.bookForm,
        isbn,
        title,
        author
      };

      if (!this.libraryService.updateBook(updated)) {
        this.bookError =
          'Total copies cannot be lower than the number of books currently issued.';
        return;
      }
    } else {
      const book: LibraryBook = {
        id: Date.now(),
        ...this.bookForm,
        isbn,
        title,
        author,
        availableCopies: this.bookForm.totalCopies
      };

      this.libraryService.addBook(book);
    }

    this.books = [...this.books];
    this.isBookFormOpen = false;
  }

  deleteBook(book: LibraryBook): void {
    const confirmed = window.confirm(
      `Delete "${book.title}" from the library?`
    );

    if (!confirmed) return;

    if (!this.libraryService.deleteBook(book.id)) {
      window.alert(
        'This book cannot be deleted while copies are currently issued.'
      );
      return;
    }

    this.books = this.books.filter(item => item.id !== book.id);
  }

  openIssueForm(book?: LibraryBook): void {
    this.issueError = '';

    this.issueForm = {
      bookId: book?.id ?? this.books.find(
        item => item.status === 'Active' && item.availableCopies > 0
      )?.id ?? 0,
      studentId: 0,
      issueDate: this.getToday(),
      dueDate: this.getDateAfterDays(14)
    };

    this.isIssueFormOpen = true;
  }

  saveIssue(): void {
    this.issueError = '';

    if (!this.issueForm.bookId || !this.issueForm.studentId) {
      this.issueError = 'Select a book and a student.';
      return;
    }

    const success = this.libraryService.issueBook(
      Number(this.issueForm.bookId),
      Number(this.issueForm.studentId),
      this.issueForm.issueDate,
      this.issueForm.dueDate
    );

    if (!success) {
      this.issueError =
        'Unable to issue this book. Check its availability and selected dates.';
      return;
    }

    this.refreshLibraryLists();
    this.isIssueFormOpen = false;
  }

  returnBook(issue: BookIssue): void {
    const confirmed = window.confirm(
      `Confirm return of "${this.getBookName(issue.bookId)}"?`
    );

    if (!confirmed) return;

    if (!this.libraryService.returnBook(issue.id, this.getToday())) {
      window.alert('Unable to process this book return.');
      return;
    }

    this.refreshLibraryLists();
  }

  private refreshLibraryLists(): void {
    this.libraryService.getLibrary().subscribe(response => {
      this.books = response.books;
      this.issues = response.issues;
    });
  }
}
