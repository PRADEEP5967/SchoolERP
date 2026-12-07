import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, tap } from 'rxjs';

import {
  Student,
  StudentResponse
} from '../Models/student.model';

@Injectable({
  providedIn: 'root'
})
export class StudentService {

  private http = inject(HttpClient);

  private readonly dataUrl = '/assets/data/students.json';
  private readonly storageKey = 'school_management_students';

  private studentsSubject = new BehaviorSubject<Student[]>([]);
  private isLoaded = false;

  // Load students from LocalStorage first, otherwise from JSON.
  getStudents(): Observable<StudentResponse> {

    if (this.isLoaded) {
      return of({ students: this.studentsSubject.value });
    }

    const savedData = localStorage.getItem(this.storageKey);

    if (savedData) {
      try {
        const students: Student[] = JSON.parse(savedData);

        if (Array.isArray(students)) {
          this.studentsSubject.next(students);
          this.isLoaded = true;

          return of({ students });
        }
      } catch (error) {
        console.error('Invalid student data in LocalStorage:', error);
        localStorage.removeItem(this.storageKey);
      }
    }

    // First-time load: get initial students from JSON.
    return this.http.get<StudentResponse>(this.dataUrl).pipe(
      tap(response => {
        const students = response.students ?? [];

        this.studentsSubject.next(students);
        this.saveToLocalStorage(students);
        this.isLoaded = true;
      })
    );
  }

  getStudentsFromStore(): Observable<Student[]> {
    return this.studentsSubject.asObservable();
  }

  getStudentById(id: number): Student | undefined {
    return this.studentsSubject.value.find(
      student => student.id === id
    );
  }

  addStudent(student: Student): void {
    const updatedStudents = [
      student,
      ...this.studentsSubject.value
    ];

    this.studentsSubject.next(updatedStudents);
    this.saveToLocalStorage(updatedStudents);
  }

  updateStudent(updatedStudent: Student): boolean {

    const students = this.studentsSubject.value;

    const index = students.findIndex(
      student => student.id === updatedStudent.id
    );

    if (index === -1) {
      return false;
    }

    const updatedStudents = [...students];
    updatedStudents[index] = updatedStudent;

    this.studentsSubject.next(updatedStudents);
    this.saveToLocalStorage(updatedStudents);

    return true;
  }

  deleteStudent(id: number): boolean {

    const students = this.studentsSubject.value;

    const exists = students.some(
      student => student.id === id
    );

    if (!exists) {
      return false;
    }

    const updatedStudents = students.filter(
      student => student.id !== id
    );

    this.studentsSubject.next(updatedStudents);
    this.saveToLocalStorage(updatedStudents);

    return true;
  }

  private saveToLocalStorage(students: Student[]): void {
    localStorage.setItem(
      this.storageKey,
      JSON.stringify(students)
    );
  }
}
