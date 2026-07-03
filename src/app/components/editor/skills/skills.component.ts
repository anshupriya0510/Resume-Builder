// components/editor/skills/skills.component.ts
import { Component, inject, signal, ElementRef, ViewChild } from '@angular/core';
import { ReactiveFormsModule, FormArray, FormGroup } from '@angular/forms';
import { ResumeService } from '../../../services/resume.service';

@Component({
  selector: 'app-skills',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './skills.component.html',
  styleUrl: './skills.component.css',
})
export class SkillsComponent {
  readonly rs = inject(ResumeService);

  @ViewChild('skillInput') skillInputRef!: ElementRef<HTMLInputElement>;

  newSkillName = signal('');

  get skillsArray(): FormArray { return this.rs.skills; }
  getGroup(i: number): FormGroup { return this.skillsArray.at(i) as FormGroup; }

  readonly levels = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
  readonly levelColors: Record<string, string> = {
    Beginner:     '#94a3b8',
    Intermediate: '#6366f1',
    Advanced:     '#8b5cf6',
    Expert:       '#22c55e',
  };

  onKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter' || event.key === ',') {
      event.preventDefault();
      this.addSkill();
    }
  }

  addSkill() {
    const name = this.newSkillName().trim();
    if (!name) return;
    // Check if first default empty skill exists
    if (this.skillsArray.length === 1 && !this.getGroup(0).get('name')?.value) {
      this.getGroup(0).get('name')?.setValue(name);
    } else {
      this.rs.addSkill(name);
    }
    this.newSkillName.set('');
  }

  levelColor(level: string): string {
    return this.levelColors[level] ?? '#94a3b8';
  }
}
