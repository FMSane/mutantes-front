import { ApplicationRef, Component, afterNextRender, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { filter, finalize, take } from 'rxjs';

import { HeaderComponent } from './shared/components/header/header.component';
import { DnaFormComponent } from './shared/components/dna-form/dna-form.component';
import { DnaActionsComponent } from './shared/components/dna-actions/dna-actions.component';
import { GridPainterComponent } from './shared/components/grid-painter/grid-painter.component';
import { DnaErrorCode, DnaService } from './core/services/dna.service';
import { LanguageService } from './core/services/language.service';
import { DnaBase, Stats } from './core/models/dna.model';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    HeaderComponent,
    DnaFormComponent,
    DnaActionsComponent,
    GridPainterComponent,
  ],
  template: `
    <div class="min-h-screen bg-slate-900 text-slate-200 font-sans pb-10 transition-colors duration-300">
      
      <app-header
        [stats]="stats()"
        (onReset)="resetStats()"
      ></app-header>

      <main class="max-w-6xl mx-auto px-4 py-8 grid lg:grid-cols-2 gap-8 items-start">
        
        <div class="space-y-6">
          <section class="bg-slate-800/50 rounded-xl p-5 border border-slate-700">
            <h2 class="font-semibold text-slate-200 mb-2 flex gap-2 text-sm uppercase tracking-wider">
              {{ lang.dict().controlPanel.title }}
            </h2>
            <p class="text-slate-400 text-xs mb-4">
              {{ lang.dict().controlPanel.subtitle }}
            </p>
            
            <div class="grid grid-cols-2 gap-4">
              <div class="bg-slate-900 p-3 rounded-lg border border-slate-700">
                <label class="block text-[10px] text-slate-500 uppercase mb-2 text-center">
                  {{ lang.dict().controlPanel.rows }} ({{ numRows }})
                </label>
                <div class="flex justify-center gap-2">
                  <button (click)="modifyRows(-1)" class="w-8 h-8 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center border border-slate-700 transition-colors disabled:opacity-50" [disabled]="numRows <= 4">-</button>
                  <button (click)="modifyRows(1)" class="w-8 h-8 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center border border-slate-700 transition-colors">+</button>
                </div>
              </div>
              <div class="bg-slate-900 p-3 rounded-lg border border-slate-700">
                <label class="block text-[10px] text-slate-500 uppercase mb-2 text-center">
                  {{ lang.dict().controlPanel.cols }} ({{ numCols }})
                </label>
                <div class="flex justify-center gap-2">
                  <button (click)="modifyCols(-1)" class="w-8 h-8 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center border border-slate-700 transition-colors disabled:opacity-50" [disabled]="numCols <= 4">-</button>
                  <button (click)="modifyCols(1)" class="w-8 h-8 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center border border-slate-700 transition-colors">+</button>
                </div>
              </div>
            </div>
          </section>

          <app-dna-form 
            [rawInput]="rawInput()" 
            (rawInputChange)="handleRawInputChange($event)"
            (onRandomize)="fillRandom()">
          </app-dna-form>
        </div>

        <div class="relative group">
          <div class="absolute -inset-1 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl blur opacity-20 group-hover:opacity-40 transition duration-1000"></div>
          
          <div class="relative bg-slate-900 p-6 rounded-xl border border-slate-700 shadow-2xl">
            <app-grid-painter
              [matrix]="matrix()" 
              (matrixChange)="updateMatrix($event)">
            </app-grid-painter>

            <app-dna-actions
              [loading]="loading()"
              [result]="result()"
              [errorMessage]="errorMessage()"
              [statusHint]="statusHint()"
              [simulationMode]="simulationMode()"
              (onAnalyze)="analyzeDna()"
              (onSimulationChange)="simulationMode.set($event)">
            </app-dna-actions>
          </div>
        </div>
      </main>
    </div>
  `,
})
export class AppComponent {
  private dnaService = inject(DnaService);
  lang = inject(LanguageService);

  matrix = signal<DnaBase[][]>([]);
  rawInput = signal('');
  loading = signal(false);
  result = signal<boolean | null>(null);
  errorCode = signal<DnaErrorCode | 'NON_SQUARE' | null>(null);
  showColdStartHint = signal(false);
  simulationMode = signal(false);
  liveStats = signal<Stats>({ count_mutant_dna: 0, count_human_dna: 0, ratio: 0 });
  liveBaseline = signal<{ mutants: number; humans: number }>({ mutants: 0, humans: 0 });
  simStats = signal<Stats>({ count_mutant_dna: 0, count_human_dna: 0, ratio: 0 });

  stats = computed<Stats>(() => {
    if (this.simulationMode()) return this.simStats();

    const current = this.liveStats();
    const base = this.liveBaseline();
    const mutants = Math.max(0, current.count_mutant_dna - base.mutants);
    const humans = Math.max(0, current.count_human_dna - base.humans);
    const ratio = humans === 0 ? mutants : mutants / humans;

    return { count_mutant_dna: mutants, count_human_dna: humans, ratio };
  });


  statusHint = computed(() =>
    this.showColdStartHint() ? this.lang.dict().actions.coldStartHint : null
  );

  errorMessage = computed(() => {
    const code = this.errorCode();
    if (!code) return null;
    const errors = this.lang.dict().errors;
    switch (code) {
      case 'NON_SQUARE':
        return errors.nonSquare(this.numRows, this.numCols);
      case 'INVALID_FORMAT':
        return errors.invalidFormat;
      case 'NETWORK_ERROR':
        return errors.networkError;
      default:
        return errors.serverError;
    }
  });

  constructor() {
    this.createInitialGrid(6);

    const appRef = inject(ApplicationRef);
    afterNextRender(() => {
      appRef.isStable.pipe(filter(Boolean), take(1)).subscribe(() => {
        this.fetchStats();
      });
    });
  }

  get numRows() { return this.matrix().length; }
  get numCols() { return this.matrix().length > 0 ? this.matrix()[0].length : 0; }

  modifyRows(delta: number) {
    const current = this.matrix();
    const cols = current.length > 0 ? current[0].length : 6;
    if (delta > 0) {
      this.updateMatrix([...current, Array(cols).fill('A' as DnaBase)]);
    } else if (delta < 0 && current.length > 4) {
      this.updateMatrix(current.slice(0, -1));
    }
  }

  modifyCols(delta: number) {
    const current = this.matrix();
    if (delta > 0) {
      this.updateMatrix(current.map((row) => [...row, 'A' as DnaBase]));
    } else if (delta < 0 && current[0].length > 4) {
      this.updateMatrix(current.map((row) => row.slice(0, -1)));
    }
  }

  updateMatrix(newMatrix: DnaBase[][]) {
    this.matrix.set(newMatrix);
    this.updateRawInputFromMatrix();
    this.result.set(null);
    this.errorCode.set(null);
  }

  handleRawInputChange(value: string) {
    this.rawInput.set(value);
    try {
      let dnaArray: string[] = [];
      if (value.trim().startsWith('{')) {
        const parsed = JSON.parse(value);
        if (parsed.dna && Array.isArray(parsed.dna)) dnaArray = parsed.dna;
      } else {
        dnaArray = value.split(/\r?\n/).map((s) => s.trim()).filter((s) => s.length > 0);
      }

      if (dnaArray.length > 0) {
        const cleanedMatrix: DnaBase[][] = dnaArray.map((rowStr) =>
          rowStr.toUpperCase().split('').filter((char) => ['A', 'C', 'G', 'T'].includes(char)) as DnaBase[]
        );

        const width = cleanedMatrix[0].length;
        const normalizedMatrix = cleanedMatrix.map((row) => {
          if (row.length < width) return [...row, ...Array(width - row.length).fill('A')];
          return row.slice(0, width);
        });

        this.matrix.set(normalizedMatrix as DnaBase[][]);
        this.result.set(null);
        this.errorCode.set(null);
      }
    } catch {
      // Ignore parse errors while typing
    }
  }

  createInitialGrid(size: number) {
    const newMatrix = Array(size).fill(null).map(() =>
      Array(size).fill(null).map(() => 'A' as DnaBase)
    );
    this.updateMatrix(newMatrix);
  }

  fillRandom() {
    const bases: DnaBase[] = ['A', 'C', 'G', 'T'];
    const newMatrix = Array(this.numRows).fill(null).map(() =>
      Array(this.numCols).fill(null).map(() => bases[Math.floor(Math.random() * bases.length)])
    );
    this.updateMatrix(newMatrix);
  }

  analyzeDna() {
    if (this.numRows !== this.numCols && !this.simulationMode()) {
      this.errorCode.set('NON_SQUARE');
      return;
    }

    this.loading.set(true);
    this.errorCode.set(null);
    this.showColdStartHint.set(false);
    this.result.set(null);

    const coldStartTimer = !this.simulationMode()
      ? setTimeout(() => this.showColdStartHint.set(true), 4000)
      : null;

    const dnaPayload = this.matrix().map((row) => row.join(''));

    this.dnaService
      .analyze(dnaPayload, this.simulationMode())
      .pipe(
        finalize(() => {
          if (coldStartTimer) clearTimeout(coldStartTimer);
          this.loading.set(false);
          this.showColdStartHint.set(false);
        })
      )
      .subscribe({
        next: (isMutant) => {
          this.result.set(isMutant);
          if (this.simulationMode()) {
            this.simStats.update((prev) => {
              const mutants = prev.count_mutant_dna + (isMutant ? 1 : 0);
              const humans = prev.count_human_dna + (isMutant ? 0 : 1);
              const ratio = humans === 0 ? mutants : mutants / humans;
              return { count_mutant_dna: mutants, count_human_dna: humans, ratio };
            });
          } else {
            this.fetchStats();
          }
        },
        error: (err: Error) => {
          const code = err.message as DnaErrorCode;
          this.errorCode.set(
            code === 'INVALID_FORMAT' || code === 'NETWORK_ERROR' ? code : 'SERVER_ERROR'
          );
        },
      });
  }

  fetchStats() {
    this.dnaService.getStats(false).subscribe((stats) => {
      if (stats) this.liveStats.set(stats);
    });
  }

  resetStats() {
    if (this.simulationMode()) {
      this.simStats.set({ count_mutant_dna: 0, count_human_dna: 0, ratio: 0 });
    } else {
      const current = this.liveStats();
      this.liveBaseline.set({
        mutants: current.count_mutant_dna,
        humans: current.count_human_dna,
      });
    }
  }

  private updateRawInputFromMatrix() {
    const dnaStrings = this.matrix().map((row) => row.join(''));
    this.rawInput.set(JSON.stringify({ dna: dnaStrings }, null, 2));
  }
}