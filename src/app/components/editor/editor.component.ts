// components/editor/editor.component.ts
import { Component, inject, signal } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ResumeService } from '../../services/resume.service';
import { PersonalInfoComponent } from './personal-info/personal-info.component';
import { SummaryComponent } from './summary/summary.component';
import { ExperienceComponent } from './experience/experience.component';
import { EducationComponent } from './education/education.component';
import { SkillsComponent } from './skills/skills.component';

type Section = 'personal' | 'summary' | 'experience' | 'education' | 'skills';

@Component({
  selector: 'app-editor',
  standalone: true,
  imports: [
    ReactiveFormsModule,
    PersonalInfoComponent,
    SummaryComponent,
    ExperienceComponent,
    EducationComponent,
    SkillsComponent,
  ],
  templateUrl: './editor.component.html',
  styleUrl: './editor.component.css',
})
export class EditorComponent {
  readonly rs = inject(ResumeService);

  activeSection = signal<Section>('personal');

  readonly sections: { id: Section; label: string; icon: string }[] = [
    { id: 'personal',    label: 'Personal',    icon: '👤' },
    { id: 'summary',     label: 'Summary',     icon: '📝' },
    { id: 'experience',  label: 'Experience',  icon: '💼' },
    { id: 'education',   label: 'Education',   icon: '🎓' },
    { id: 'skills',      label: 'Skills',      icon: '⚡' },
  ];

  setSection(id: Section) {
    this.activeSection.set(id);
  }

  isSectionDone(id: Section): boolean {
    const s = this.rs.sectionStatus();
    return !!(s as any)[id];
  }
}
