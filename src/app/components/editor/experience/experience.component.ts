// components/editor/experience/experience.component.ts
import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule, FormGroup, FormArray } from '@angular/forms';
import { ResumeService } from '../../../services/resume.service';

@Component({
  selector: 'app-experience',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './experience.component.html',
  styleUrl: './experience.component.css',
})
export class ExperienceComponent {
  readonly rs = inject(ResumeService);

  // Tracks which entry card is expanded
  expandedIndex = signal<number>(0);

  get experienceArray(): FormArray { return this.rs.experience; }

  getGroup(i: number): FormGroup {
    return this.experienceArray.at(i) as FormGroup;
  }

  getBullets(i: number): FormArray {
    return this.getGroup(i).get('bullets') as FormArray;
  }

  toggle(i: number) {
    this.expandedIndex.set(this.expandedIndex() === i ? -1 : i);
  }

  trackByIndex(i: number) { return i; }
}
