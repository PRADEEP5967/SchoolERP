
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, tap } from 'rxjs';

import {
  Subject,
  SubjectResponse
} from '../Models/subject.model';

@Injectable({
  providedIn: 'root'
})
export class SubjectService {
  private http = inject(HttpClient);

  private readonly dataUrl = '/assets/data/subjects.json';
  private readonly storageKey = 'school_management_subjects';

  private subjects: Subject[] = [];
  private isLoaded = false;

  getSubjects(): Observable<SubjectResponse> {
    if (this.isLoaded) {
      return of({ subjects: this.subjects });
    }

    const storedData = localStorage.getItem(this.storageKey);

    if (storedData) {
      try {
        const parsed = JSON.parse(storedData);

        if (Array.isArray(parsed)) {
          this.subjects = parsed;
          this.isLoaded = true;

          return of({ subjects: this.subjects });
        }
      } catch {
        localStorage.removeItem(this.storageKey);
      }
    }

    return this.http.get<SubjectResponse>(this.dataUrl).pipe(
      tap(response => {
        this.subjects = response.subjects ?? [];
        this.isLoaded = true;
        this.saveToStorage();
      })
    );
  }

  getSubjectsFromStore(): Subject[] {
    return [...this.subjects];
  }

  getSubjectById(id: number): Subject | undefined {
    return this.subjects.find(subject => subject.id === id);
  }

  addSubject(subject: Subject): void {
    this.subjects = [subject, ...this.subjects];
    this.saveToStorage();
  }

  updateSubject(updatedSubject: Subject): boolean {
    const exists = this.subjects.some(
      subject => subject.id === updatedSubject.id
    );

    if (!exists) return false;

    this.subjects = this.subjects.map(subject =>
      subject.id === updatedSubject.id
        ? updatedSubject
        : subject
    );

    this.saveToStorage();
    return true;
  }

  deleteSubject(id: number): boolean {
    const exists = this.subjects.some(
      subject => subject.id === id
    );

    if (!exists) return false;

    this.subjects = this.subjects.filter(
      subject => subject.id !== id
    );

    this.saveToStorage();
    return true;
  }

  private saveToStorage(): void {
    localStorage.setItem(
      this.storageKey,
      JSON.stringify(this.subjects)
    );
  }
}
