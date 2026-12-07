import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormsModule,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

import { TimetableService } from '../../../Core/Services/timetable.service';

import {
  TimetableEntry,
  WeekDay
} from '../../../Core/Models/timetable.model';

@Component({
  selector: 'app-timetable-management',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatIconModule,
    MatButtonModule
  ],
  templateUrl: './timetable-management.html',
  styleUrl: './timetable-management.scss'
})
export class TimetableManagementComponent implements OnInit {

  private fb = inject(FormBuilder);
  private timetableService = inject(TimetableService);

  entries: TimetableEntry[] = [];

  days: WeekDay[] = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday'
  ];

  classes = [
    'Class 5',
    'Class 6',
    'Class 7',
    'Class 8',
    'Class 9',
    'Class 10'
  ];

  sections = ['A', 'B', 'C'];

  subjects = [
    'Mathematics',
    'English',
    'Science',
    'Hindi',
    'Social Studies',
    'Computer Science'
  ];

  teachers = [
    'Anjali Sharma',
    'Rahul Verma',
    'Priya Singh',
    'Amit Kumar'
  ];

  selectedClass = 'Class 5';
  selectedSection = 'A';
  selectedDay: WeekDay = 'Monday';

  isLoading = false;
  showForm = false;
  isEditMode = false;

  errorMessage = '';
  successMessage = '';

  editingId: number | null = null;

  timetableForm = this.fb.group({
    day: ['Monday' as WeekDay, Validators.required],
    subject: ['', Validators.required],
    teacherName: ['', Validators.required],
    roomNumber: ['', Validators.required],
    startTime: ['09:00', Validators.required],
    endTime: ['09:45', Validators.required]
  });

  ngOnInit(): void {
    this.loadTimetable();
  }

  loadTimetable(): void {

    this.isLoading = true;

    this.timetableService.getTimetable().subscribe({
      next: response => {
        this.entries = response.timetable;
        this.isLoading = false;
      },
      error: error => {
        console.error(error);
        this.errorMessage = 'Unable to load timetable.';
        this.isLoading = false;
      }
    });
  }

  get filteredEntries(): TimetableEntry[] {

    return this.entries
      .filter(entry =>
        entry.className === this.selectedClass &&
        entry.section === this.selectedSection
      )
      .sort((a, b) =>
        a.startTime.localeCompare(b.startTime)
      );
  }

  get dayEntries(): TimetableEntry[] {
    return this.filteredEntries.filter(
      entry => entry.day === this.selectedDay
    );
  }

  get totalPeriods(): number {
    return this.filteredEntries.length;
  }

  get totalSubjects(): number {
    return new Set(this.filteredEntries.map(entry => entry.subject)).size;
  }

  get totalTeachers(): number {
    return new Set(this.filteredEntries.map(entry => entry.teacherName)).size;
  }

  getEntriesForDay(day: WeekDay): TimetableEntry[] {
    return this.filteredEntries
      .filter(entry => entry.day === day)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  }

  openAddForm(): void {

    this.isEditMode = false;
    this.editingId = null;
    this.errorMessage = '';
    this.successMessage = '';

    this.timetableForm.reset({
      day: this.selectedDay,
      subject: '',
      teacherName: '',
      roomNumber: '',
      startTime: '09:00',
      endTime: '09:45'
    });

    this.showForm = true;
  }

  openEditForm(entry: TimetableEntry): void {

    this.isEditMode = true;
    this.editingId = entry.id;
    this.errorMessage = '';
    this.successMessage = '';

    this.timetableForm.patchValue({
      day: entry.day,
      subject: entry.subject,
      teacherName: entry.teacherName,
      roomNumber: entry.roomNumber,
      startTime: entry.startTime,
      endTime: entry.endTime
    });

    this.showForm = true;
  }

  closeForm(): void {
    this.showForm = false;
    this.editingId = null;
  }

  private hasConflict(candidate: TimetableEntry): string | null {

    const candidateStart = this.toMinutes(candidate.startTime);
    const candidateEnd = this.toMinutes(candidate.endTime);

    if (candidateEnd <= candidateStart) {
      return 'End time must be later than start time.';
    }

    const conflict = this.entries.find(entry => {

      if (entry.id === candidate.id) return false;
      if (entry.day !== candidate.day) return false;

      const existingStart = this.toMinutes(entry.startTime);
      const existingEnd = this.toMinutes(entry.endTime);

      const overlaps =
        candidateStart < existingEnd &&
        candidateEnd > existingStart;

      if (!overlaps) return false;

      const sameClass =
        entry.className === candidate.className &&
        entry.section === candidate.section;

      const sameTeacher =
        entry.teacherName === candidate.teacherName;

      const sameRoom =
        entry.roomNumber.toLowerCase() ===
        candidate.roomNumber.toLowerCase();

      if (sameClass) return true;

      if (sameTeacher) return true;

      if (sameRoom) return true;

      return false;
    });

    if (!conflict) return null;

    if (
      conflict.className === candidate.className &&
      conflict.section === candidate.section
    ) {
      return 'This class already has a period during the selected time.';
    }

    if (conflict.teacherName === candidate.teacherName) {
      return 'This teacher is already assigned during this time.';
    }

    return 'This classroom is already occupied during this time.';
  }

  private toMinutes(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  }

  saveTimetable(): void {

    if (this.timetableForm.invalid) {
      this.timetableForm.markAllAsTouched();
      return;
    }

    const value = this.timetableForm.getRawValue();

    const entry: TimetableEntry = {
      id: this.editingId ?? Date.now(),
      className: this.selectedClass,
      section: this.selectedSection,
      day: value.day!,
      subject: value.subject!,
      teacherName: value.teacherName!,
      roomNumber: value.roomNumber!,
      startTime: value.startTime!,
      endTime: value.endTime!
    };

    const conflict = this.hasConflict(entry);

    if (conflict) {
      this.errorMessage = conflict;
      return;
    }

    if (this.isEditMode) {

      const updated = this.timetableService.updateEntry(entry);

      if (!updated) {
        this.errorMessage = 'Unable to update timetable entry.';
        return;
      }

      this.successMessage = 'Timetable updated successfully!';

    } else {

      this.timetableService.addEntry(entry);
      this.successMessage = 'Timetable entry added successfully!';
    }

    this.entries = this.timetableService.getEntries();

    this.closeForm();
    this.errorMessage = '';
  }

  deleteEntry(id: number): void {

    const confirmed = window.confirm(
      'Are you sure you want to delete this timetable entry?'
    );

    if (!confirmed) return;

    const deleted = this.timetableService.deleteEntry(id);

    if (deleted) {
      this.entries = this.timetableService.getEntries();
      this.successMessage = 'Timetable entry deleted successfully!';
      this.errorMessage = '';
    }
  }

  selectDay(day: WeekDay): void {
    this.selectedDay = day;
  }
}
