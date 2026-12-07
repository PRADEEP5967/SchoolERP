
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, tap } from 'rxjs';

import {
  LibraryBook,
  BookIssue,
  LibraryResponse
} from '../Models/library.model';

@Injectable({
  providedIn: 'root'
})
export class LibraryService {
  private http = inject(HttpClient);

  private readonly dataUrl = '/assets/data/library.json';
  private readonly storageKey = 'school_management_library';

  private booksSubject = new BehaviorSubject<LibraryBook[]>([]);
  private issuesSubject = new BehaviorSubject<BookIssue[]>([]);

  private isLoaded = false;

  getLibrary(): Observable<LibraryResponse> {
    if (this.isLoaded) {
      return of({
        books: this.booksSubject.value,
        issues: this.issuesSubject.value
      });
    }

    const stored = this.readFromStorage();

    if (stored) {
      this.setData(stored);
      this.isLoaded = true;

      return of(stored);
    }

    return this.http.get<LibraryResponse>(this.dataUrl).pipe(
      tap(response => {
        const data: LibraryResponse = {
          books: response.books ?? [],
          issues: response.issues ?? []
        };

        this.setData(data);
        this.saveToStorage();
        this.isLoaded = true;
      })
    );
  }

  getBooksFromStore(): Observable<LibraryBook[]> {
    return this.booksSubject.asObservable();
  }

  getIssuesFromStore(): Observable<BookIssue[]> {
    return this.issuesSubject.asObservable();
  }

  addBook(book: LibraryBook): void {
    this.booksSubject.next([
      book,
      ...this.booksSubject.value
    ]);

    this.saveToStorage();
  }

  updateBook(updatedBook: LibraryBook): boolean {
    const books = [...this.booksSubject.value];
    const index = books.findIndex(book => book.id === updatedBook.id);

    if (index === -1) return false;

    const activeIssues = this.issuesSubject.value.filter(
      issue =>
        issue.bookId === updatedBook.id &&
        issue.status === 'Issued'
    ).length;

    if (updatedBook.totalCopies < activeIssues) {
      return false;
    }

    books[index] = {
      ...updatedBook,
      availableCopies: updatedBook.totalCopies - activeIssues
    };

    this.booksSubject.next(books);
    this.saveToStorage();

    return true;
  }

  deleteBook(id: number): boolean {
    const hasActiveIssues = this.issuesSubject.value.some(
      issue => issue.bookId === id && issue.status === 'Issued'
    );

    if (hasActiveIssues) return false;

    const books = this.booksSubject.value;
    const exists = books.some(book => book.id === id);

    if (!exists) return false;

    this.booksSubject.next(books.filter(book => book.id !== id));
    this.saveToStorage();

    return true;
  }

  issueBook(
    bookId: number,
    studentId: number,
    issueDate: string,
    dueDate: string
  ): boolean {
    const book = this.booksSubject.value.find(item => item.id === bookId);

    if (!book || book.status !== 'Active' || book.availableCopies <= 0) {
      return false;
    }

    if (!studentId || dueDate < issueDate) {
      return false;
    }

    const issue: BookIssue = {
      id: Date.now(),
      bookId,
      studentId,
      issueDate,
      dueDate,
      returnDate: null,
      status: 'Issued'
    };

    this.issuesSubject.next([
      issue,
      ...this.issuesSubject.value
    ]);

    this.booksSubject.next(
      this.booksSubject.value.map(item =>
        item.id === bookId
          ? { ...item, availableCopies: item.availableCopies - 1 }
          : item
      )
    );

    this.saveToStorage();

    return true;
  }

  returnBook(issueId: number, returnDate: string): boolean {
    const issue = this.issuesSubject.value.find(
      item => item.id === issueId
    );

    if (!issue || issue.status === 'Returned') {
      return false;
    }

    if (!returnDate || returnDate < issue.issueDate) {
      return false;
    }

    this.issuesSubject.next(
      this.issuesSubject.value.map(item =>
        item.id === issueId
          ? {
              ...item,
              status: 'Returned',
              returnDate
            }
          : item
      )
    );

    this.booksSubject.next(
      this.booksSubject.value.map(book =>
        book.id === issue.bookId
          ? {
              ...book,
              availableCopies: Math.min(
                book.totalCopies,
                book.availableCopies + 1
              )
            }
          : book
      )
    );

    this.saveToStorage();

    return true;
  }

  private setData(data: LibraryResponse): void {
    this.booksSubject.next(data.books);
    this.issuesSubject.next(data.issues);
  }

  private readFromStorage(): LibraryResponse | null {
    try {
      const stored = localStorage.getItem(this.storageKey);

      if (!stored) return null;

      const parsed: unknown = JSON.parse(stored);

      if (
        typeof parsed !== 'object' ||
        parsed === null ||
        !('books' in parsed) ||
        !('issues' in parsed) ||
        !Array.isArray(parsed.books) ||
        !Array.isArray(parsed.issues)
      ) {
        return null;
      }

      return parsed as LibraryResponse;
    } catch {
      return null;
    }
  }

  private saveToStorage(): void {
    const data: LibraryResponse = {
      books: this.booksSubject.value,
      issues: this.issuesSubject.value
    };

    localStorage.setItem(this.storageKey, JSON.stringify(data));
  }
}
