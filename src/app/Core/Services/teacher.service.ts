import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, tap } from 'rxjs';

import {
  Teacher,
  TeacherResponse
} from '../Models/teacher.model';

@Injectable({
  providedIn: 'root'
})
export class TeacherService {

  private http = inject(HttpClient);

  private readonly dataUrl = '/assets/data/teachers.json';
  private readonly storageKey = 'school_management_teachers';

  private teachersSubject = new BehaviorSubject<Teacher[]>([]);
  private isLoaded = false;

  getTeachers(): Observable<TeacherResponse> {

    if (this.isLoaded) {
      return of({ teachers: this.teachersSubject.value });
    }

    const savedData = localStorage.getItem(this.storageKey);

    if (savedData) {
      try {
        const teachers: Teacher[] = JSON.parse(savedData);

        if (Array.isArray(teachers)) {
          this.teachersSubject.next(teachers);
          this.isLoaded = true;

          return of({ teachers });
        }
      } catch (error) {
        console.error('Invalid teacher data:', error);
        localStorage.removeItem(this.storageKey);
      }
    }

    return this.http.get<TeacherResponse>(this.dataUrl).pipe(
      tap(response => {
        const teachers = response.teachers ?? [];

        this.teachersSubject.next(teachers);
        this.saveToStorage(teachers);
        this.isLoaded = true;
      })
    );
  }

  getTeachersFromStore(): Observable<Teacher[]> {
    return this.teachersSubject.asObservable();
  }

  getTeacherById(id: number): Teacher | undefined {
    return this.teachersSubject.value.find(
      teacher => teacher.id === id
    );
  }

  addTeacher(teacher: Teacher): void {
    const updatedTeachers = [
      teacher,
      ...this.teachersSubject.value
    ];

    this.teachersSubject.next(updatedTeachers);
    this.saveToStorage(updatedTeachers);
  }

  updateTeacher(updatedTeacher: Teacher): boolean {

    const teachers = this.teachersSubject.value;

    const index = teachers.findIndex(
      teacher => teacher.id === updatedTeacher.id
    );

    if (index === -1) {
      return false;
    }

    const updatedTeachers = [...teachers];
    updatedTeachers[index] = updatedTeacher;

    this.teachersSubject.next(updatedTeachers);
    this.saveToStorage(updatedTeachers);

    return true;
  }

  deleteTeacher(id: number): boolean {

    const teachers = this.teachersSubject.value;

    const exists = teachers.some(
      teacher => teacher.id === id
    );

    if (!exists) {
      return false;
    }

    const updatedTeachers = teachers.filter(
      teacher => teacher.id !== id
    );

    this.teachersSubject.next(updatedTeachers);
    this.saveToStorage(updatedTeachers);

    return true;
  }

  private saveToStorage(teachers: Teacher[]): void {
    localStorage.setItem(
      this.storageKey,
      JSON.stringify(teachers)
    );
  }
}
