import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import {
  Exam,
  ExamSchedule
} from '../../../Core/Models/exam.model';
import { Subject } from '../../../Core/Models/subject.model';
import { ExamMark } from '../../../Core/Models/exam-mark.model';
import { ExamService } from '../../../Core/Services/exam.service';
import { StudentService } from '../../../Core/Services/student.service';
import { ExamMarkService } from '../../../Core/Services/exam-mark.service';
import { SubjectService } from '../../../Core/Services/subject.service';
import { MarksManagementComponent } from './marks-management';

describe('MarksManagementComponent', () => {
  let component: MarksManagementComponent;
  let fixture: ComponentFixture<MarksManagementComponent>;

  const exam: Exam = {
    id: 1,
    name: 'Final Examination',
    className: 'Class 5',
    academicYear: '2026-2027',
    startDate: '2026-12-10',
    endDate: '2026-12-15',
    status: 'Upcoming'
  };

  const schedule: ExamSchedule = {
    id: 101,
    examId: exam.id,
    subjectId: 1,
    className: 'Class 5',
    section: 'A',
    examDate: '2026-12-10',
    maxMarks: 100,
    passingMarks: 35
  };

  const subject: Subject = {
    id: schedule.subjectId,
    subjectCode: 'MATH-05',
    subjectName: 'Mathematics',
    description: '',
    className: 'Class 5',
    section: 'A',
    teacherId: null,
    subjectType: 'Compulsory',
    weeklyPeriods: 5,
    status: 'Active'
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MarksManagementComponent],
      providers: [
        {
          provide: ExamService,
          useValue: {
            getExams: () => of({ exams: [exam], schedules: [schedule] })
          }
        },
        {
          provide: StudentService,
          useValue: {
            getStudents: () => of({ students: [] })
          }
        },
        {
          provide: ExamMarkService,
          useValue: {
            getMarks: () => of({ marks: [] }),
            getMarksBySchedule: () => [] as ExamMark[],
            saveMarks: () => undefined
          }
        },
        {
          provide: SubjectService,
          useValue: {
            getSubjects: () => of({ subjects: [subject] })
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(MarksManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads subject names for the schedule selector', () => {
    component.selectedExamId = exam.id;
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;

    expect(component.isLoading).toBe(false);
    expect(component.getSubjectName(schedule.subjectId)).toBe('Mathematics');
    expect(compiled.textContent).toContain('Mathematics');
  });

  it('returns a fallback for unknown subject ids', () => {
    expect(component.getSubjectName(999)).toBe('Unknown Subject');
  });
});
