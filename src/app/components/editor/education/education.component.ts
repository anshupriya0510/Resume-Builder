// components/editor/education/education.component.ts
import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormArray, FormGroup } from '@angular/forms';
import { ResumeService } from '../../../services/resume.service';

@Component({
  selector: 'app-education',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './education.component.html',
  styleUrl: './education.component.css',
})
export class EducationComponent {
  readonly rs = inject(ResumeService);
  expandedIndex = signal<number>(0);

  get educationArray(): FormArray { return this.rs.education; }
  getGroup(i: number): FormGroup  { return this.educationArray.at(i) as FormGroup; }
  toggle(i: number) { this.expandedIndex.set(this.expandedIndex() === i ? -1 : i); }

  readonly degreeOptions = ['High School Diploma', "Associate's", "Bachelor's", "Master's", 'MBA', 'PhD', 'Bootcamp Certificate', 'Other'];
  readonly currentYear = new Date().getFullYear();
  readonly years = Array.from({ length: 40 }, (_, i) => this.currentYear + 2 - i);
}
