import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, tap } from 'rxjs';

import {
  SchoolClass,
  ClassResponse
} from '../Models/school-class.model';

@Injectable({
  providedIn: 'root'
})
export class ClassService {

  private http = inject(HttpClient);

  private readonly dataUrl = '/assets/data/classes.json';
  private readonly storageKey = 'school_management_classes';

  private classesSubject = new BehaviorSubject<SchoolClass[]>([]);
  private isLoaded = false;

  getClasses(): Observable<ClassResponse> {

    if (this.isLoaded) {
      return of({ classes: this.classesSubject.value });
    }

    const savedData = localStorage.getItem(this.storageKey);

    if (savedData) {
      try {
        const classes: SchoolClass[] = JSON.parse(savedData);

        if (Array.isArray(classes)) {
          this.classesSubject.next(classes);
          this.isLoaded = true;

          return of({ classes });
        }
      } catch (error) {
        console.error('Invalid class data:', error);
        localStorage.removeItem(this.storageKey);
      }
    }

    return this.http.get<ClassResponse>(this.dataUrl).pipe(
      tap(response => {
        const classes = response.classes ?? [];

        this.classesSubject.next(classes);
        this.saveToStorage(classes);
        this.isLoaded = true;
      })
    );
  }

  getClassesFromStore(): Observable<SchoolClass[]> {
    return this.classesSubject.asObservable();
  }

  addClass(schoolClass: SchoolClass): void {
    const updatedClasses = [
      schoolClass,
      ...this.classesSubject.value
    ];

    this.classesSubject.next(updatedClasses);
    this.saveToStorage(updatedClasses);
  }

  updateClass(updatedClass: SchoolClass): boolean {

    const classes = this.classesSubject.value;

    const index = classes.findIndex(
      item => item.id === updatedClass.id
    );

    if (index === -1) {
      return false;
    }

    const updatedClasses = [...classes];
    updatedClasses[index] = updatedClass;

    this.classesSubject.next(updatedClasses);
    this.saveToStorage(updatedClasses);

    return true;
  }

  deleteClass(id: number): boolean {

    const classes = this.classesSubject.value;

    const exists = classes.some(item => item.id === id);

    if (!exists) {
      return false;
    }

    const updatedClasses = classes.filter(
      item => item.id !== id
    );

    this.classesSubject.next(updatedClasses);
    this.saveToStorage(updatedClasses);

    return true;
  }

  private saveToStorage(classes: SchoolClass[]): void {
    localStorage.setItem(
      this.storageKey,
      JSON.stringify(classes)
    );
  }
}
