// services/resume.service.ts
//
// The single source of truth for the entire app.
//
// Pattern:
//   Angular ReactiveFormsModule owns form state + validation.
//   toSignal() bridges form.valueChanges → a reactive signal.
//   computed() derives all metrics from that signal — zero manual subscriptions.

import { Injectable, computed, inject } from '@angular/core';
import { FormBuilder, FormArray, Validators, FormGroup, FormControl } from '@angular/forms';
import { toSignal } from '@angular/core/rxjs-interop';
import { ACTION_VERBS, POWER_KEYWORDS } from '../models/resume.model';

@Injectable({ providedIn: 'root' })
export class ResumeService {
  private fb = inject(FormBuilder);

  // ─── Master FormGroup ──────────────────────────────────────────────────────

  readonly form = this.fb.group({
    personal: this.fb.group({
      fullName: ['', [Validators.required, Validators.minLength(2)]],
      email:    ['', [Validators.required, Validators.email]],
      phone:    [''],
      location: [''],
      linkedin: [''],
      website:  [''],
      tagline:  [''],
    }),
    summary:    ['', [Validators.maxLength(600)]],
    experience: this.fb.array([this.makeExperienceGroup()]),
    education:  this.fb.array([this.makeEducationGroup()]),
    skills:     this.fb.array([this.makeSkillGroup()]),
    projects:   this.fb.array([this.makeProjectGroup()]),
  });

  // ─── Signal Bridge: valueChanges → signal ──────────────────────────────────
  // toSignal() subscribes internally and cleans up with the injection context.
  // This is the idiomatic Angular 20 bridge between forms and the signal world.
  private readonly value = toSignal(this.form.valueChanges, {
    initialValue: this.form.getRawValue(),
  });

  // ─── Computed Metrics ──────────────────────────────────────────────────────

  /** Total word count across summary + all experience bullets. */
  readonly wordCount = computed(() => {
    const v = this.value();
    const summaryWords = this.countWords(v.summary ?? '');
    const bulletWords = (v.experience ?? []).reduce((acc, exp) => {
      return acc + (exp?.bullets ?? []).reduce((a, b) => a + this.countWords(b ?? ''), 0);
    }, 0);
    return summaryWords + bulletWords;
  });

  /** Estimated reading time in minutes (avg 200wpm). */
  readonly readingTime = computed(() =>
    Math.max(0.1, this.wordCount() / 200).toFixed(1)
  );

  /**
   * ATS Score 0–100.
   * Weighted: action verbs (40) + power keywords (25) + measurable results (20) + completeness (15)
   */
  readonly atsScore = computed(() => {
    const v = this.value();
    const text = this.extractAllText(v).toLowerCase();

    // Action verbs
    const verbHits = ACTION_VERBS.filter(v => text.includes(v)).length;
    const verbScore = Math.min(40, Math.round((verbHits / 8) * 40));

    // Power keywords
    const kwHits = POWER_KEYWORDS.filter(k => text.includes(k)).length;
    const kwScore = Math.min(25, Math.round((kwHits / 5) * 25));

    // Measurable results (numbers, %, $)
    const measurable = (text.match(/\d+%|\$\d+|\d+x|\d+k|\d+ (users|customers|engineers|countries)/gi) ?? []).length;
    const measurableScore = Math.min(20, measurable * 5);

    // Completeness
    const hasName    = !!(v.personal?.fullName?.trim());
    const hasEmail   = !!(v.personal?.email?.trim());
    const hasSummary = (v.summary?.trim().length ?? 0) > 40;
    const hasExp     = (v.experience ?? []).some(e => e?.company?.trim());
    const hasEdu     = (v.education ?? []).some(e => e?.school?.trim());
    const hasSkills  = (v.skills ?? []).some(s => s?.name?.trim());
    const complete   = [hasName, hasEmail, hasSummary, hasExp, hasEdu, hasSkills].filter(Boolean).length;
    const completenessScore = Math.round((complete / 6) * 15);

    return verbScore + kwScore + measurableScore + completenessScore;
  });

  /** Which specific action verbs were found. */
  readonly foundVerbs = computed(() => {
    const text = this.extractAllText(this.value()).toLowerCase();
    return ACTION_VERBS.filter(v => text.includes(v));
  });

  /** Which power keywords were found. */
  readonly foundKeywords = computed(() => {
    const text = this.extractAllText(this.value()).toLowerCase();
    return POWER_KEYWORDS.filter(k => text.includes(k));
  });

  /** Missing action verbs (top 8 that aren't found). */
  readonly missingVerbs = computed(() =>
    ACTION_VERBS.filter(v => !this.foundVerbs().includes(v)).slice(0, 8)
  );

  /** Strength label derived from ATS score. */
  readonly strengthLabel = computed(() => {
    const s = this.atsScore();
    if (s >= 80) return 'Excellent';
    if (s >= 60) return 'Strong';
    if (s >= 35) return 'Good';
    return 'Weak';
  });

  readonly strengthColor = computed(() => {
    const s = this.atsScore();
    if (s >= 80) return '#22c55e';
    if (s >= 60) return '#6366f1';
    if (s >= 35) return '#f59e0b';
    return '#ef4444';
  });

  /** Per-section completion flags for the sidebar nav. */
  readonly sectionStatus = computed(() => {
    const v = this.value();
    return {
      personal:   !!(v.personal?.fullName?.trim() && v.personal?.email?.trim()),
      summary:    (v.summary?.trim().length ?? 0) > 20,
      experience: (v.experience ?? []).some(e => e?.company?.trim() && e?.role?.trim()),
      education:  (v.education ?? []).some(e => e?.school?.trim()),
      skills:     (v.skills ?? []).some(s => s?.name?.trim()),
      projects:   (v.projects ?? []).some(p => p?.name?.trim()),
    };
  });

  /** Overall completion percentage (0–100). */
  readonly completionPct = computed(() => {
    const s = this.sectionStatus();
    const done = Object.values(s).filter(Boolean).length;
    return Math.round((done / 6) * 100);
  });

  // ─── FormArray Accessors ───────────────────────────────────────────────────

  get experience(): FormArray { return this.form.get('experience') as FormArray; }
  get education():  FormArray { return this.form.get('education')  as FormArray; }
  get skills():     FormArray { return this.form.get('skills')     as FormArray; }
  get projects():   FormArray { return this.form.get('projects')   as FormArray; }

  // ─── FormArray Mutations ───────────────────────────────────────────────────

  addExperience()         { this.experience.push(this.makeExperienceGroup()); }
  removeExperience(i: number) { this.experience.removeAt(i); }

  addEducation()          { this.education.push(this.makeEducationGroup()); }
  removeEducation(i: number)  { this.education.removeAt(i); }

  addSkill(name = '')     { this.skills.push(this.makeSkillGroup(name)); }
  removeSkill(i: number)  { this.skills.removeAt(i); }

  addProject()            { this.projects.push(this.makeProjectGroup()); }
  removeProject(i: number){ this.projects.removeAt(i); }

  addBullet(expIndex: number) {
    const bullets = (this.experience.at(expIndex) as FormGroup).get('bullets') as FormArray;
    bullets.push(new FormControl(''));
  }

  removeBullet(expIndex: number, bulletIndex: number) {
    const bullets = (this.experience.at(expIndex) as FormGroup).get('bullets') as FormArray;
    if (bullets.length > 1) bullets.removeAt(bulletIndex);
  }

  // ─── Factory Methods ───────────────────────────────────────────────────────

  makeExperienceGroup() {
    return this.fb.group({
      company:   [''],
      role:      [''],
      location:  [''],
      startDate: [''],
      endDate:   [''],
      current:   [false],
      bullets:   this.fb.array([new FormControl('')]),
    });
  }

  makeEducationGroup() {
    return this.fb.group({
      school:         [''],
      degree:         [''],
      field:          [''],
      graduationYear: [''],
      gpa:            [''],
    });
  }

  makeSkillGroup(name = '') {
    return this.fb.group({
      name:  [name],
      level: ['Intermediate'],
    });
  }

  makeProjectGroup() {
    return this.fb.group({
      name:        [''],
      description: [''],
      url:         [''],
      tech:        [''],
    });
  }

  // ─── Helpers ───────────────────────────────────────────────────────────────

  private countWords(text: string): number {
    return text.trim() ? text.trim().split(/\s+/).length : 0;
  }

  private extractAllText(v: any): string {
    const parts: string[] = [
      v?.personal?.fullName ?? '',
      v?.personal?.tagline ?? '',
      v?.summary ?? '',
      ...(v?.experience ?? []).flatMap((e: any) => [
        e?.role ?? '', e?.company ?? '',
        ...(e?.bullets ?? []),
      ]),
      ...(v?.skills ?? []).map((s: any) => s?.name ?? ''),
      ...(v?.projects ?? []).map((p: any) => `${p?.name ?? ''} ${p?.description ?? ''} ${p?.tech ?? ''}`),
    ];
    return parts.join(' ');
  }
}
