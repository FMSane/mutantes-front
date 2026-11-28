import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { Stats } from '../models/dna.model';
import { environment } from '../../../environments/environment';

export type DnaErrorCode = 'INVALID_FORMAT' | 'NETWORK_ERROR' | 'SERVER_ERROR';

@Injectable({
  providedIn: 'root',
})
export class DnaService {
  private http = inject(HttpClient);
  private readonly API_URL = environment.apiUrl;

  analyze(dna: string[], simulationMode: boolean): Observable<boolean> {
    if (simulationMode) {
      return new Observable((observer) => {
        setTimeout(() => {
          const isMutant = this.simulateBackendLogic(dna);
          observer.next(isMutant);
          observer.complete();
        }, 800);
      });
    }

    return this.http.post<boolean | null>(`${this.API_URL}/mutant`, { dna }).pipe(
      map((res) => (typeof res === 'boolean' ? res : true)),
      catchError((error: HttpErrorResponse) => {
        if (error.status === 403) {
          const backendMsg: string = error.error?.error ?? '';
          if (backendMsg.toLowerCase().includes('invalid')) {
            return throwError(() => new Error('INVALID_FORMAT' satisfies DnaErrorCode));
          }
          return of(false);
        }

        if (error.status === 0) {
          return throwError(() => new Error('NETWORK_ERROR' satisfies DnaErrorCode));
        }

        return throwError(() => new Error('SERVER_ERROR' satisfies DnaErrorCode));
      })
    );
  }

  getStats(simulationMode: boolean): Observable<Stats | null> {
    if (simulationMode) return of(null);
    return this.http.get<Stats>(`${this.API_URL}/stats`).pipe(
      catchError(() => of(null))
    );
  }

  private simulateBackendLogic(dna: string[]): boolean {
    const R = dna.length;
    const C = dna[0]?.length ?? 0;
    if (R === 0 || R !== C) return false;

    let sequencesFound = 0;

    const check = (r: number, c: number, dr: number, dc: number) => {
      if (r + 3 * dr >= R || r + 3 * dr < 0 || c + 3 * dc >= C || c + 3 * dc < 0) return false;
      const base = dna[r][c];
      return (
        base === dna[r + dr][c + dc] &&
        base === dna[r + 2 * dr][c + 2 * dc] &&
        base === dna[r + 3 * dr][c + 3 * dc]
      );
    };

    for (let r = 0; r < R; r++) {
      for (let c = 0; c < C; c++) {
        if (check(r, c, 0, 1)) sequencesFound++;
        if (check(r, c, 1, 0)) sequencesFound++;
        if (check(r, c, 1, 1)) sequencesFound++;
        if (check(r, c, 1, -1)) sequencesFound++;
        if (sequencesFound > 1) return true;
      }
    }
    return false;
  }
}