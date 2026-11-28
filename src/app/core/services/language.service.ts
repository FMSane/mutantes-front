import {
    Injectable,
    InjectionToken,
    PLATFORM_ID,
    TransferState,
    computed,
    inject,
    makeStateKey,
    signal,
} from '@angular/core';
import { DOCUMENT, isPlatformBrowser, isPlatformServer } from '@angular/common';

export type AppLang = 'en' | 'es';

export const INITIAL_LANG = new InjectionToken<AppLang>('INITIAL_LANG', {
    providedIn: 'root',
    factory: () => 'en',
});

export function detectBrowserLang(): AppLang {
    if (typeof document !== 'undefined') {
        const match = document.cookie.match(/(?:^|;\s*)user-lang=(en|es)(?:;|$)/);
        if (match) return match[1] as AppLang;
    }
    if (typeof navigator !== 'undefined' && navigator.language) {
        return navigator.language.toLowerCase().startsWith('es') ? 'es' : 'en';
    }
    return 'en';
}

export function detectServerLang(req: Request | null): AppLang {
    const cookieHeader = req?.headers.get('cookie') ?? '';
    const cookieMatch = cookieHeader.match(/(?:^|;\s*)user-lang=(en|es)(?:;|$)/);
    if (cookieMatch) return cookieMatch[1] as AppLang;

    const acceptLang = req?.headers.get('accept-language')?.toLowerCase() ?? '';
    if (acceptLang.startsWith('es')) return 'es';

    return 'en';
}

const DICT = {
    en: {
        header: {
            subtitle: 'Detection System v4.0',
            humans: 'Humans',
            mutants: 'Mutants',
            ratio: 'Ratio',
            reset: 'Reset counters',
        },
        controlPanel: {
            title: '🧬 Control Panel',
            subtitle: 'Adjust the matrix size (NxN) and configure the bases.',
            rows: 'Rows',
            cols: 'Columns',
        },
        form: {
            title: 'Quick Load (JSON/Text)',
            randomize: '⚡ Random',
            placeholder: 'Paste JSON {"dna": [...]} or plain text...',
            syncHint: '* Automatic bidirectional sync.',
        },
        grid: {
            painterMode: 'Painter Mode',
        },
        actions: {
            processing: 'Processing...',
            mutantDetected: '⚠️ MUTANT DETECTED',
            humanDetected: '👤 HUMAN DETECTED',
            analyzeSample: 'ANALYZE SAMPLE',
            simulationMode: 'Simulation Mode',
            coldStartHint: 'Waking up Render instance (the first request may take ~30-50s)...',
        },
        errors: {
            nonSquare: (r: number, c: number) =>
                `The API requires a square NxN matrix (current: ${r}x${c}).`,
            invalidFormat:
                'Invalid DNA format: the matrix must be square (NxN) using only A, C, G, T bases.',
            networkError:
                'Could not reach the Render server. Check your connection or try Simulation Mode.',
            serverError: 'Unexpected error while analyzing the DNA sequence.',
        },
    },
    es: {
        header: {
            subtitle: 'Sistema de Detección v4.0',
            humans: 'Humanos',
            mutants: 'Mutantes',
            ratio: 'Ratio',
            reset: 'Reiniciar contadores',
        },
        controlPanel: {
            title: '🧬 Panel de Control',
            subtitle: 'Ajusta el tamaño de la matriz (NxN) y configura las bases.',
            rows: 'Filas',
            cols: 'Columnas',
        },
        form: {
            title: 'Carga Rápida (JSON/Texto)',
            randomize: '⚡ Aleatorio',
            placeholder: 'Pegar JSON {"dna": [...]} o texto plano...',
            syncHint: '* Sincronización bidireccional automática.',
        },
        grid: {
            painterMode: 'Modo Pintor',
        },
        actions: {
            processing: 'Procesando...',
            mutantDetected: '⚠️ MUTANTE DETECTADO',
            humanDetected: '👤 HUMANO DETECTADO',
            analyzeSample: 'ANALIZAR MUESTRA',
            simulationMode: 'Modo Simulación',
            coldStartHint:
                'Despertando instancia en Render (puede demorar ~30-50s en la primera petición)...',
        },
        errors: {
            nonSquare: (r: number, c: number) =>
                `La API requiere una matriz cuadrada NxN (actual: ${r}x${c}).`,
            invalidFormat:
                'Formato de ADN inválido: la matriz debe ser cuadrada (NxN) con bases A, C, G, T.',
            networkError:
                'No se pudo conectar con el servidor en Render. Verificá tu conexión o probá el Modo Simulación.',
            serverError: 'Error inesperado al analizar la secuencia en el servidor.',
        },
    },
} as const;

const LANG_STATE_KEY = makeStateKey<AppLang>('MUTANT_APP_LANG');

@Injectable({ providedIn: 'root' })
export class LanguageService {
    private platformId = inject(PLATFORM_ID);
    private document = inject(DOCUMENT);
    private transferState = inject(TransferState);
    private initialLang = inject(INITIAL_LANG);

    currentLang = signal<AppLang>(this.resolveInitialLang());
    dict = computed(() => DICT[this.currentLang()]);

    constructor() {
        this.document.documentElement.lang = this.currentLang();
    }

    setLang(lang: AppLang): void {
        this.currentLang.set(lang);
        this.document.documentElement.lang = lang;
        if (isPlatformBrowser(this.platformId)) {
            document.cookie = `user-lang=${lang}; path=/; max-age=31536000; SameSite=Lax`;
        }
    }

    private resolveInitialLang(): AppLang {
        if (isPlatformServer(this.platformId)) {
            this.transferState.set(LANG_STATE_KEY, this.initialLang);
            return this.initialLang;
        }

        if (this.transferState.hasKey(LANG_STATE_KEY)) {
            return this.transferState.get(LANG_STATE_KEY, this.initialLang);
        }

        return this.initialLang;
    }
}