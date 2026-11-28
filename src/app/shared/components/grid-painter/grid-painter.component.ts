import { Component, Input, Output, EventEmitter, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DnaBase } from '../../../core/models/dna.model';
import { LanguageService } from '../../../core/services/language.service';

function getCommonBaseClass(base: string): string {
  switch (base) {
    case 'A': return 'bg-emerald-900/50 text-emerald-400 border-emerald-600 hover:bg-emerald-800/50';
    case 'C': return 'bg-blue-900/50 text-blue-400 border-blue-600 hover:bg-blue-800/50';
    case 'G': return 'bg-amber-900/50 text-amber-400 border-amber-600 hover:bg-amber-800/50';
    case 'T': return 'bg-rose-900/50 text-rose-400 border-rose-600 hover:bg-rose-800/50';
    default: return 'bg-slate-700 text-slate-300 border-slate-500';
  }
}

@Component({
  selector: 'app-grid-painter',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="flex flex-col gap-4">
      <div class="flex justify-between items-center bg-slate-900 p-2 rounded-lg border border-slate-700 shadow-inner">
        <div class="flex gap-2">
          @for (base of bases; track base) {
            <button (click)="selectedTool = base" [class.ring-2]="selectedTool === base" 
               class="ring-blue-400 w-8 h-8 rounded flex items-center justify-center transition-all font-bold text-xs shadow-sm cursor-pointer"
               [ngClass]="selectedTool === base ? 'bg-slate-700' : 'bg-slate-800 text-slate-500 hover:text-slate-300'">
              <span [ngClass]="getBaseColor(base)">{{ base }}</span>
            </button>
          }
        </div>
        <div class="text-[10px] text-slate-500 uppercase tracking-wider px-2">
          {{ lang.dict().grid.painterMode }}
        </div>
      </div>

      <div class="overflow-auto max-h-[60vh] border border-slate-700 rounded-lg bg-slate-900 p-4 flex justify-center items-start">
        <div class="grid gap-1 select-none" 
             [style.grid-template-columns]="'repeat(' + numCols + ', minmax(0, 1fr))'"
             (mouseleave)="isDragging = false" (mouseup)="isDragging = false">
          @for (row of matrix; track $index; let r = $index) {
            @for (base of row; track $index; let c = $index) {
              <div (mousedown)="startPainting(r, c)" (mouseenter)="paintIfDragging(r, c)"
                class="w-8 h-8 rounded md:rounded-md font-bold text-sm flex items-center justify-center border-b-2 cursor-crosshair transition-colors duration-75 shadow-sm"
                [ngClass]="getBaseClass(base)">
                {{ base }}
              </div>
            }
          }
        </div>
      </div>
    </div>
  `,
})
export class GridPainterComponent {
  lang = inject(LanguageService);
  @Input({ required: true }) matrix!: DnaBase[][];
  @Output() matrixChange = new EventEmitter<DnaBase[][]>();

  get numCols() { return this.matrix.length > 0 ? this.matrix[0].length : 0; }

  bases: DnaBase[] = ['A', 'C', 'G', 'T'];
  selectedTool: DnaBase = 'A';
  isDragging = false;

  startPainting(r: number, c: number) {
    this.isDragging = true;
    this.paint(r, c);
  }

  paintIfDragging(r: number, c: number) {
    if (this.isDragging) this.paint(r, c);
  }

  paint(r: number, c: number) {
    if (this.matrix[r][c] !== this.selectedTool) {
      const newMatrix = this.matrix.map((row) => [...row]);
      newMatrix[r][c] = this.selectedTool;
      this.matrixChange.emit(newMatrix);
    }
  }

  getBaseClass(base: string) { return getCommonBaseClass(base); }

  getBaseColor(base: string): string {
    switch (base) {
      case 'A': return 'text-emerald-400';
      case 'C': return 'text-blue-400';
      case 'G': return 'text-amber-400';
      case 'T': return 'text-rose-400';
      default: return '';
    }
  }
}