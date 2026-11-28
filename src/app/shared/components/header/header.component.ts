import { Component, Input, Output, EventEmitter, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Stats } from '../../../core/models/dna.model';
import { LanguageService } from '../../../core/services/language.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule],
  template: `
    <header class="bg-slate-950 border-b border-slate-800 sticky top-0 z-50 shadow-lg backdrop-blur bg-opacity-95">
      <div class="max-w-6xl mx-auto px-4 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
        
        <div class="flex items-center gap-3">
          <div class="w-10 h-10 bg-gradient-to-tr from-purple-600 to-blue-500 rounded-lg flex items-center justify-center shadow-lg shadow-purple-900/50 animate-pulse">
            <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
            </svg>
          </div>
          <div>
            <h1 class="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
              Magneto DNA Scanner
            </h1>
            <p class="text-xs text-slate-400">{{ lang.dict().header.subtitle }}</p>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-center gap-2 text-xs font-mono">
          <div class="px-3 py-1 bg-slate-900 rounded border border-slate-700 flex flex-col items-center">
            <span class="text-slate-500 uppercase text-[10px]">{{ lang.dict().header.humans }}</span>
            <span class="text-blue-400 font-bold text-lg leading-none">{{ stats.count_human_dna }}</span>
          </div>

          <div class="px-3 py-1 bg-slate-900 rounded border border-purple-900/50 flex flex-col items-center">
            <span class="text-slate-500 uppercase text-[10px]">{{ lang.dict().header.mutants }}</span>
            <span class="text-purple-400 font-bold text-lg leading-none">{{ stats.count_mutant_dna }}</span>
          </div>

          <div class="px-3 py-1 bg-slate-900 rounded border border-slate-700 flex flex-col items-center">
            <span class="text-slate-500 uppercase text-[10px]">{{ lang.dict().header.ratio }}</span>
            <span class="text-emerald-400 font-bold text-lg leading-none">{{ stats.ratio | number:'1.0-2' }}</span>
          </div>

          <button
            type="button"
            (click)="handleReset()"
            class="p-2 hover:bg-slate-800 rounded text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
            [title]="lang.dict().header.reset"
            [attr.aria-label]="lang.dict().header.reset"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              class="h-4 w-4 transition-transform duration-300"
              [class.-rotate-180]="spinning()"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>

          <div class="ml-1 inline-flex items-center rounded-lg bg-slate-900 p-0.5 border border-slate-700 font-sans text-xs font-semibold">
            <button
              type="button"
              (click)="lang.setLang('en')"
              class="px-2 py-1 rounded-md transition-colors cursor-pointer"
              [ngClass]="lang.currentLang() === 'en' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'"
            >
              EN
            </button>
            <button
              type="button"
              (click)="lang.setLang('es')"
              class="px-2 py-1 rounded-md transition-colors cursor-pointer"
              [ngClass]="lang.currentLang() === 'es' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-slate-200'"
            >
              ES
            </button>
          </div>
        </div>

      </div>
    </header>
  `,
})
export class HeaderComponent {
  lang = inject(LanguageService);
  @Input({ required: true }) stats!: Stats;
  @Output() onReset = new EventEmitter<void>();

  spinning = signal(false);

  handleReset(): void {
    this.spinning.set(true);
    this.onReset.emit();
    setTimeout(() => this.spinning.set(false), 300);
  }
}