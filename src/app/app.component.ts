// app.component.ts — Root shell
import { Component } from '@angular/core';
import { EditorComponent } from './components/editor/editor.component';
import { PreviewComponent } from './components/preview/preview.component';
import { MetricsComponent } from './components/metrics/metrics.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [EditorComponent, PreviewComponent, MetricsComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css',
})
export class AppComponent {}
