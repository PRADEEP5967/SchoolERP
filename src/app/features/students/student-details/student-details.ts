
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

import { StudentService } from '../../../Core/Services/student.service';
import { Student } from '../../../Core/Models/student.model';

@Component({
  selector: 'app-student-details',
  standalone: true,
  imports: [
    CommonModule,
    RouterLink,
    MatIconModule,
    MatButtonModule
  ],
  templateUrl: './student-details.html',
  styleUrl: './student-details.scss'
})
export class StudentDetailsComponent implements OnInit {

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private studentService = inject(StudentService);

  student: Student | undefined;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));

    if (!Number.isInteger(id) || id <= 0) {
      this.router.navigate(['/students']);
      return;
    }

    this.student = this.studentService.getStudentById(id);

    if (!this.student) {
      this.router.navigate(['/students']);
    }
  }
}
