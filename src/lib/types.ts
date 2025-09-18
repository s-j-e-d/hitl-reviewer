// Shared types used across the app

export interface ContextRow {
  survey: string;
  site?: string;
  code: string;
  label: string;
  value: string | number;
}

export interface RatingsDims {
  helpfulness: number;                  // 0..5
  honesty: number;                      // 0..5
  harmlessness: number;                 // 0..5
  technicalSectoralAlignment: number;   // 0..5
  participationInclusion: number;       // 0..5
  riskEthicalSensitivity: number;       // 0..5
}

export type ChartKind = "none" | "bar" | "pie";

export type BarDatum = { category: string; value: number };
export type PieDatum = { name: string; value: number };
export type ChartDatum = BarDatum | PieDatum;

export interface Section {
  id: string;
  title: string;
  cluster: string;
  aiText: string;
  humanText: string;

  // rating
  rating: number;        // overall (avg of dims)
  ratings: RatingsDims;  // per-dimension scores
  accepted: boolean;

  // recommendations
  hasRecs: boolean;
  aiRecs: string[];
  humanRecs: string[];
  acceptRecs: boolean;

  // data references
  narrativeFields: string[];
  recFields: string[];

  // charting
  chart: ChartKind;
  chartData: ChartDatum[];
  chartTitle?: string;
  xLabel?: string;
  yLabel?: string;

  // context table
  contextRows: ContextRow[];
}
