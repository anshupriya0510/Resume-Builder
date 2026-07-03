// components/preview/preview.component.ts
import { Component, inject, computed } from '@angular/core';
import { ResumeService } from '../../services/resume.service';
import { toSignal } from '@angular/core/rxjs-interop';
import { ResumeData } from '../../models/resume.model';

@Component({
  selector: 'app-preview',
  standalone: true,
  imports: [],
  templateUrl: './preview.component.html',
  styleUrl: './preview.component.css',
})
export class PreviewComponent {
  readonly rs = inject(ResumeService);

  // Typed bridge: form.valueChanges → Signal<Partial<ResumeData>>
  private readonly formValue = toSignal(this.rs.form.valueChanges, {
    initialValue: this.rs.form.getRawValue() as Partial<ResumeData>,
  });

  // Expose a fully-typed snapshot of the current resume value
  readonly resume = computed(() => this.formValue());

  // Pre-computed section visibility flags (no arrow fns needed in template)
  readonly hasExperience = computed(() =>
    (this.formValue().experience ?? []).some(e => e?.company || e?.role)
  );
  readonly hasEducation = computed(() =>
    (this.formValue().education ?? []).some(e => e?.school)
  );
  readonly hasSkills = computed(() =>
    (this.formValue().skills ?? []).some(s => s?.name)
  );
  readonly hasProjects = computed(() =>
    (this.formValue().projects ?? []).some(p => p?.name)
  );
  readonly isEmpty = computed(() =>
    !this.formValue().personal?.fullName && !this.formValue().summary
  );

  downloadPdf() {
    window.print();
  }

  // Helper: filter non-empty bullets
  nonEmptyBullets(bullets: (string | null)[] | null | undefined): string[] {
    return (bullets ?? []).filter((b): b is string => !!b?.trim());
  }
}
