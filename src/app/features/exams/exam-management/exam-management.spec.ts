import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { Exam, ExamSubject, StudentMark } from '../../../Core/Models/exam.model';
import { Student } from '../../../Core/Models/student.model';
import { ExamService } from '../../../Core/Services/exam.service';
import { StudentService } from '../../../Core/Services/student.service';
import { ExamManagementComponent } from './exam-management';

describe('ExamManagementComponent', () => {
  let component: ExamManagementComponent;
  let fixture: ComponentFixture<ExamManagementComponent>;
  let savedMarks: StudentMark[];

  const exam: Exam = {
    id: 1,
    name: 'Midterm',
    className: 'Class 10',
    academicYear: '2026-2027',
    startDate: '2026-12-10',
    endDate: '2026-12-15',
    status: 'Upcoming'
  };

  const subject: ExamSubject = {
    id: 1,
    name: 'Mathematics',
    maxMarks: 100,
    passingMarks: 35
  };

  const student: Student = {
    id: 1,
    admissionNumber: 'ADM2026001',
    firstName: 'Rahul',
    lastName: 'Sharma',
    email: 'rahul@example.com',
    phone: '9876543210',
    gender: 'Male',
    className: 'Class 10',
    section: 'A',
    admissionDate: '2026-04-10',
    status: 'Active'
  };

  beforeEach(async () => {
    savedMarks = [];

    await TestBed.configureTestingModule({
      imports: [ExamManagementComponent],
      providers: [
        {
          provide: ExamService,
          useValue: {
            getExams: () => of({ exams: [exam] }),
            getSubjects: () => [subject],
            getMarks: () => [],
            saveMarks: (mark: StudentMark) => savedMarks.push(mark)
          }
        },
        {
          provide: StudentService,
          useValue: {
            getStudents: () => of({ students: [student] })
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(ExamManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('requires a mark for every subject', () => {
    component.selectedExamId = exam.id;
    component.openMarksForm(student);
    component.saveStudentMarks();

    expect(component.errorMessage).toBe('Enter marks for every subject.');
    expect(savedMarks).toHaveLength(0);
  });

  it('saves entered marks as numbers', () => {
    component.selectedExamId = exam.id;
    component.openMarksForm(student);
    component.marksBySubject[subject.id] = 88;
    component.saveStudentMarks();

    expect(savedMarks).toHaveLength(1);
    expect(savedMarks[0].subjectMarks[0].obtainedMarks).toBe(88);
  });
});
