import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, tap } from 'rxjs';

import {
  Exam,
  ExamResponse,
  ExamSchedule,
  ExamSubject,
  StudentMark
} from '../Models/exam.model';

@Injectable({
  providedIn: 'root'
})
export class ExamService {

  private http = inject(HttpClient);

  private readonly dataUrl = '/assets/data/exams.json';
  private readonly examKey = 'school_management_exams';
  private readonly scheduleKey = 'school_management_exam_schedules';
  private readonly subjectKey = 'school_management_exam_subjects';
  private readonly marksKey = 'school_management_student_marks';

  private exams: Exam[] = [];
  private schedules: ExamSchedule[] = [];
  private subjects: ExamSubject[] = [];
  private marks: StudentMark[] = [];

  private loaded = false;

  getExams(): Observable<ExamResponse> {

    if (this.loaded) {
      return of({ exams: this.exams, schedules: this.schedules });
    }

    let storedExams: Exam[] | null = null;
    let storedSchedules: ExamSchedule[] | null = null;

    try {
      const savedExams = localStorage.getItem(this.examKey);
      const savedSchedules = localStorage.getItem(this.scheduleKey);
      const savedSubjects = localStorage.getItem(this.subjectKey);
      const savedMarks = localStorage.getItem(this.marksKey);

      if (savedSchedules) {
        const parsed: unknown = JSON.parse(savedSchedules);
        if (!Array.isArray(parsed)) {
          throw new Error('Invalid exam schedule data.');
        }
        storedSchedules = parsed as ExamSchedule[];
      }

      if (savedSubjects) {
        const parsed: unknown = JSON.parse(savedSubjects);
        this.subjects = Array.isArray(parsed) ? parsed : [];
      }

      if (savedMarks) {
        const parsed: unknown = JSON.parse(savedMarks);
        this.marks = Array.isArray(parsed) ? parsed : [];
      }

      if (savedExams) {
        const parsed: unknown = JSON.parse(savedExams);

        if (Array.isArray(parsed)) {
          storedExams = parsed as Exam[];
        } else {
          throw new Error('Invalid exam data.');
        }
      }

      if (storedExams && storedSchedules) {
        this.exams = storedExams;
        this.schedules = storedSchedules;
        this.loaded = true;
        return of({
          exams: this.exams,
          schedules: this.schedules
        });
      }
    } catch (error) {
      console.error('Exam storage error:', error);
      localStorage.removeItem(this.examKey);
      localStorage.removeItem(this.scheduleKey);
      localStorage.removeItem(this.subjectKey);
      localStorage.removeItem(this.marksKey);
      storedExams = null;
      storedSchedules = null;
    }

    return this.http.get<ExamResponse>(this.dataUrl).pipe(
      tap(response => {
        this.exams = storedExams ?? response.exams ?? [];
        this.schedules = storedSchedules ?? response.schedules ?? [];
        this.loaded = true;
        this.saveExams();
        this.saveSchedules();
      })
    );
  }

  getSubjects(): ExamSubject[] {
    return this.subjects;
  }

  getMarks(): StudentMark[] {
    return this.marks;
  }

  addExam(exam: Exam): void {
    this.exams = [exam, ...this.exams];
    this.saveExams();
  }

  saveSubjects(subjects: ExamSubject[]): void {
    this.subjects = subjects;
    localStorage.setItem(this.subjectKey, JSON.stringify(this.subjects));
  }

  saveMarks(mark: StudentMark): void {

    const index = this.marks.findIndex(
      item =>
        item.examId === mark.examId &&
        item.studentId === mark.studentId
    );

    if (index >= 0) {
      this.marks[index] = mark;
    } else {
      this.marks = [mark, ...this.marks];
    }

    localStorage.setItem(this.marksKey, JSON.stringify(this.marks));
  }

  private saveExams(): void {
    localStorage.setItem(this.examKey, JSON.stringify(this.exams));
  }

  private saveSchedules(): void {
    localStorage.setItem(this.scheduleKey, JSON.stringify(this.schedules));
  }
}
