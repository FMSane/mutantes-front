export type DnaBase = 'A' | 'C' | 'G' | 'T';

export interface Stats {
  count_mutant_dna: number;
  count_human_dna: number;
  ratio: number;
}