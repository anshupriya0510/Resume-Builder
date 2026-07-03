// components/editor/personal-info/personal-info.component.ts
import { Component, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ResumeService } from '../../../services/resume.service';

@Component({
  selector: 'app-personal-info',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './personal-info.component.html',
  styleUrl: './personal-info.component.css',
})
export class PersonalInfoComponent {
  readonly rs = inject(ResumeService);
  get personal() { return this.rs.form.get('personal') as any; }
}
