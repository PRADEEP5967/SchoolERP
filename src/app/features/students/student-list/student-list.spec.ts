import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting
} from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { StudentListComponent } from './student-list';

describe('StudentList', () => {
  let component: StudentListComponent;
  let fixture: ComponentFixture<StudentListComponent>;
  let httpTestingController: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [StudentListComponent],
      providers: [
        provideRouter([]),
        provideHttpClient(),
        provideHttpClientTesting()
      ],
    }).compileComponents();

    httpTestingController = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(StudentListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();

    httpTestingController.expectOne('/assets/data/students.json').flush({
      students: [
        {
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
        }
      ]
    });

    await fixture.whenStable();
    fixture.detectChanges();
  });

  afterEach(() => {
    httpTestingController.verify();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display students after loading the records', () => {
    const compiled = fixture.nativeElement as HTMLElement;

    expect(component.isLoading).toBe(false);
    expect(component.students).toHaveLength(1);
    expect(compiled.textContent).toContain('Rahul Sharma');
    expect(compiled.textContent).toContain('ADM2026001');
  });
});
