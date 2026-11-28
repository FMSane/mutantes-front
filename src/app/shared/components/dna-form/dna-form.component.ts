import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LanguageService } from '../../../core/services/language.service';

@Component({
  selector: 'app-dna-form',
  standalone: true,
  imports: [FormsModule],
  template: `
    <section class="bg-slate-800/50 rounded-xl p-5 border border-slate-700 transition-colors duration-300">
      <div class="flex justify-between items-center mb-3">
        <h3 class="text-xs font-semibold text-slate-500 uppercase tracking-wider">
          {{ lang.dict().form.title }}
        </h3>
        <button (click)="onRandomize.emit()" class="text-xs text-blue-500 hover:text-blue-400 flex items-center gap-1 transition-colors">
          {{ lang.dict().form.randomize }}
        </button>
      </div>
      <textarea 
        [ngModel]="rawInput" 
        (ngModelChange)="rawInputChange.emit($event)"
        [placeholder]="lang.dict().form.placeholder"
        class="w-full h-48 bg-slate-900 border border-slate-700 rounded-lg p-3 font-mono text-xs text-slate-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition-all resize-none placeholder-slate-600"
      ></textarea>
      <p class="text-[10px] text-slate-500 mt-2">{{ lang.dict().form.syncHint }}</p>
    </section>
  `,
})
export class DnaFormComponent {
  lang = inject(LanguageService);
  @Input() rawInput = '';
  @Output() rawInputChange = new EventEmitter<string>();
  @Output() onRandomize = new EventEmitter<void>();
}