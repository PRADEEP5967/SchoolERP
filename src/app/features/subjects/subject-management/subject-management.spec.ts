import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';

import { SchoolClass } from '../../../Core/Models/school-class.model';
import { SubjectManagementComponent } from './subject-management';
import { ClassService } from '../../../Core/Services/class.service';
import { SubjectService } from '../../../Core/Services/subject.service';
import { TeacherService } from '../../../Core/Services/teacher.service';

describe('SubjectManagementComponent', () => {
  let component: SubjectManagementComponent;
  let fixture: ComponentFixture<SubjectManagementComponent>;

  const schoolClass: SchoolClass = {
    id: 1,
    className: 'Class 5',
    classTeacher: 'Teacher',
    capacity: 30,
    sections: ['A', 'B'],
    status: 'Active'
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [SubjectManagementComponent],
      providers: [
        {
          provide: ClassService,
          useValue: {
            getClasses: () => of({ classes: [schoolClass] })
          }
        },
        {
          provide: SubjectService,
          useValue: {
            getSubjects: () => of({ subjects: [] }),
            getSubjectsFromStore: () => [],
            addSubject: () => undefined,
            updateSubject: () => true,
            deleteSubject: () => true
          }
        },
        {
          provide: TeacherService,
          useValue: {
            getTeachers: () => of({ teachers: [] })
          }
        }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(SubjectManagementComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('uses the class section list in the subject form', () => {
    component.formData.className = 'Class 5';

    expect(component.sectionsForSelectedClass).toEqual(['A', 'B']);
  });

  it('selects the first available section when adding a subject', () => {
    component.openAddForm();

    expect(component.formData.className).toBe('Class 5');
    expect(component.formData.section).toBe('A');
  });
});
