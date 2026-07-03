// components/editor/summary/summary.component.ts
import { Component, computed, inject } from '@angular/core';
import { ReactiveFormsModule } from '@angular/forms';
import { ResumeService } from '../../../services/resume.service';
import { toSignal } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-summary',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './summary.component.html',
  styleUrl: './summary.component.css',
})
export class SummaryComponent {
  readonly rs = inject(ResumeService);

  readonly summaryControl = this.rs.form.get('summary')!;

  // Bridge the single control's valueChanges to a signal for char count
  private readonly summaryValue = toSignal(this.summaryControl.valueChanges, {
    initialValue: this.summaryControl.value ?? '',
  });

  readonly charCount = computed(() => (this.summaryValue() ?? '').length);
  readonly charLimit = 600;
  readonly charPct   = computed(() => Math.min(100, (this.charCount() / this.charLimit) * 100));
  readonly charColor = computed(() => {
    const pct = this.charPct();
    if (pct > 90) return 'var(--clr-danger)';
    if (pct > 70) return 'var(--clr-warn)';
    return 'var(--clr-accent)';
  });
}
