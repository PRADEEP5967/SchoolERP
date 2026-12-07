
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of, tap } from 'rxjs';
import {
  ExamMark,
  ExamMarkResponse
} from '../Models/exam-mark.model';

@Injectable({
  providedIn: 'root'
})
export class ExamMarkService {
  private http = inject(HttpClient);

  private readonly dataUrl = '/assets/data/exam-marks.json';
  private readonly storageKey = 'school_management_exam_marks';

  private marksSubject = new BehaviorSubject<ExamMark[]>([]);
  private isLoaded = false;

  getMarks(): Observable<ExamMarkResponse> {
    if (this.isLoaded) {
      return of({ marks: this.marksSubject.value });
    }

    const storedData = localStorage.getItem(this.storageKey);

    if (storedData) {
      try {
        const parsed: ExamMarkResponse = JSON.parse(storedData);

        if (!Array.isArray(parsed.marks)) {
          throw new Error('Invalid marks data.');
        }

        this.marksSubject.next(parsed.marks);
        this.isLoaded = true;

        return of(parsed);
      } catch {
        localStorage.removeItem(this.storageKey);
      }
    }

    return this.http.get<ExamMarkResponse>(this.dataUrl).pipe(
      tap(response => {
        this.marksSubject.next(response.marks ?? []);
        this.isLoaded = true;
        this.saveToStorage();
      })
    );
  }

  getMarksFromStore(): Observable<ExamMark[]> {
    return this.marksSubject.asObservable();
  }

  getMarksBySchedule(scheduleId: number): ExamMark[] {
    return this.marksSubject.value.filter(
      mark => mark.scheduleId === scheduleId
    );
  }

  saveMarks(newMarks: ExamMark[]): void {
    const existing = [...this.marksSubject.value];

    newMarks.forEach(mark => {
      const index = existing.findIndex(
        item =>
          item.scheduleId === mark.scheduleId &&
          item.studentId === mark.studentId
      );

      if (index >= 0) {
        existing[index] = mark;
      } else {
        existing.push(mark);
      }
    });

    this.marksSubject.next(existing);
    this.saveToStorage();
  }

  deleteMarksBySchedule(scheduleId: number): void {
    this.marksSubject.next(
      this.marksSubject.value.filter(
        mark => mark.scheduleId !== scheduleId
      )
    );

    this.saveToStorage();
  }

  private saveToStorage(): void {
    const response: ExamMarkResponse = {
      marks: this.marksSubject.value
    };

    localStorage.setItem(
      this.storageKey,
      JSON.stringify(response)
    );
  }
}
