
import { Routes } from '@angular/router';
import { ReportManagementComponent } from './features/reports/report-management/report-management';
import { AnnouncementManagementComponent } from './features/announcements/announcement-management/announcement-management';
import { LibraryManagementComponent } from './features/library/library-management/library-management';

export const routes: Routes = [
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/dashboard')
        .then(m => m.DashboardComponent)
  },
  {
    path: 'students/new',
    loadComponent: () =>
      import('./features/students/student-form/student-form')
        .then(m => m.StudentFormComponent)
  },
  {
    path: 'students/edit/:id',
    loadComponent: () =>
      import('./features/students/student-form/student-form')
        .then(m => m.StudentFormComponent)
  },
  {
    path: 'students/view/:id',
    loadComponent: () =>
      import('./features/students/student-details/student-details')
        .then(m => m.StudentDetailsComponent)
  },
  {
    path: 'students',
    loadComponent: () =>
      import('./features/students/student-list/student-list')
        .then(m => m.StudentListComponent)
  },
  {
    path: 'classes',
    loadComponent: () =>
      import('./features/classes/class-management/class-management')
        .then(m => m.ClassManagementComponent)
  },
  {
  path: 'teachers',
  loadComponent: () =>
    import('./features/teachers/teacher-management/teacher-management')
      .then(m => m.TeacherManagementComponent)
},
{
  path: 'attendance',
  loadComponent: () =>
    import('./features/attendance/attendance-management/attendance-management')
      .then(m => m.AttendanceManagementComponent)
},
{
  path: 'fees',
  loadComponent: () =>
    import('./features/fees/fee-management/fee-management')
      .then(m => m.FeeManagementComponent)
},
{
  path: 'exams',
  loadComponent: () =>
    import('./features/exams/exam-management/exam-management')
      .then(m => m.ExamManagementComponent)
},
{
  path: 'timetable',
  loadComponent: () =>
    import('./features/timetable/timetable-management/timetable-management')
      .then(m => m.TimetableManagementComponent)
},
{
  path: 'parents',
  loadComponent: () =>
    import('./features/parents/parent-management/parent-management')
      .then(m => m.ParentManagementComponent)
},
{
  path: 'subjects',
  loadComponent: () =>
    import('./features/subjects/subject-management/subject-management')
      .then(m => m.SubjectManagementComponent)
},
{
  path: 'marks',
  loadComponent: () =>
    import('./features/results/marks-management/marks-management')
      .then(m => m.MarksManagementComponent)
},
{
  path: 'reports',
  component: ReportManagementComponent
},
  {
  path: 'announcements',
  component: AnnouncementManagementComponent
},
{
  path: 'library',
  component: LibraryManagementComponent
},
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: 'dashboard'
  }
];
