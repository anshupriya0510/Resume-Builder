// components/metrics/metrics.component.ts
import { Component, inject } from '@angular/core';
import { ResumeService } from '../../services/resume.service';

@Component({
  selector: 'app-metrics',
  standalone: true,
  imports: [],
  templateUrl: './metrics.component.html',
  styleUrl: './metrics.component.css',
})
export class MetricsComponent {
  readonly rs = inject(ResumeService);

  // SVG circle ring constants
  readonly radius = 36;
  readonly circumference = 2 * Math.PI * this.radius; // ≈ 226.2
}
