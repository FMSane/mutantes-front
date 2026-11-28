import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LanguageService } from '../../../core/services/language.service';

@Component({
  selector: 'app-dna-actions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="flex flex-col gap-3 mt-4">
      <button 
        (click)="onAnalyze.emit()" 
        [disabled]="loading"
        class="w-full py-3 rounded-lg font-bold text-white shadow-lg transition-all transform hover:-translate-y-1 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none flex justify-center items-center gap-2 text-sm uppercase tracking-wide"
        [ngClass]="getButtonClass()"
      >
        @if (loading) {
          <svg class="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          {{ lang.dict().actions.processing }}
        } @else {
          @if (result === true) { <span>{{ lang.dict().actions.mutantDetected }}</span> } 
          @else if (result === false) { <span>{{ lang.dict().actions.humanDetected }}</span> } 
          @else { {{ lang.dict().actions.analyzeSample }} }
        }
      </button>

      @if (loading && statusHint) {
        <div class="p-2 bg-blue-950/60 border border-blue-800/70 rounded text-blue-200 text-xs text-center">
          {{ statusHint }}
        </div>
      }
      
      @if (errorMessage) {
        <div class="p-2 bg-red-900/50 border border-red-800 rounded text-red-200 text-xs text-center">
          {{ errorMessage }}
        </div>
      }

      <div class="pt-3 border-t border-slate-700 flex justify-between items-center text-xs text-slate-500">
        <label class="flex items-center gap-2 cursor-pointer hover:text-slate-400">
          <input type="checkbox" [ngModel]="simulationMode" (ngModelChange)="onSimulationChange.emit($event)" class="rounded bg-slate-900 border-slate-700 text-blue-600 focus:ring-offset-slate-900">
          {{ lang.dict().actions.simulationMode }}
        </label>
      </div>
    </div>
  `,
})
export class DnaActionsComponent {
  lang = inject(LanguageService);
  @Input() loading = false;
  @Input() result: boolean | null = null;
  @Input() errorMessage: string | null = null;
  @Input() statusHint: string | null = null;
  @Input() simulationMode = false;
  @Output() onAnalyze = new EventEmitter<void>();
  @Output() onSimulationChange = new EventEmitter<boolean>();

  getButtonClass(): string {
    if (this.result === null) return 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:shadow-blue-900/50';
    if (this.result === true) return 'bg-gradient-to-r from-purple-600 to-pink-600 ring-2 ring-purple-400 animate-pulse';
    return 'bg-slate-800 text-slate-400 border border-slate-700';
  }
}