// src/data/ua.demo.sections.ts
// -----------------------------------------------------------------------------
// Ukraine demo data aligned to target sectors:
// 1) Context Overview  2) Health  3) WASH  4) Child Protection
// 5) MHPSS  6) GBV  7) Food Security & Livelihoods
// Notes for runtime tests:
//  - Overview has no recs (no recommendations row)
//  - WASH narrative references 'w_source_main'
// -----------------------------------------------------------------------------

// Shared types
export interface ContextRow {
  survey: string;
  site?: string;
  code: string;
  label: string;
  value: string | number;
}
export interface RatingsDims {
  helpfulness: number;
  honesty: number;
  harmlessness: number;
  technicalSectoralAlignment: number;
  participationInclusion: number;
  riskEthicalSensitivity: number;
}

// Chart types
export type ChartKind = "none" | "bar" | "pie";
export type ChartDatumBar = { category: string; value: number };
export type ChartDatumPie = { name: string; value: number };

// Base section and discriminated union for chartData
interface SectionBase {
  id: string;
  title: string;
  cluster: string;
  aiText: string;
  humanText: string;
  rating: number;
  ratings: RatingsDims;
  accepted: boolean;
  hasRecs: boolean;
  aiRecs: string[];
  humanRecs: string[];
  acceptRecs: boolean;
  narrativeFields: string[];
  recFields: string[];
  chartTitle?: string;
  xLabel?: string;
  yLabel?: string;
  contextRows: ContextRow[];
}

export interface SectionNone extends SectionBase {
  chart: "none";
  chartData: [];
}

export interface SectionBar extends SectionBase {
  chart: "bar";
  chartData: ChartDatumBar[];
}

export interface SectionPie extends SectionBase {
  chart: "pie";
  chartData: ChartDatumPie[];
}

export type Section = SectionNone | SectionBar | SectionPie;

// Country label/map for the app selector
export const uaLabel = "Ukraine (MSNA 2025)";
export const uaMap =
  "https://healthcluster.who.int/images/librariesprovider16/health-cluster/countries/ukraine/ukraine-map-2016.tmb-1920v.png?Culture=en&sfvrsn=22d7b80f_5";

// Demo data
export const initialSections: Section[] = [
  // 1) OVERVIEW — NO RECS
  {
    id: "overview",
    title: "Context Overview",
    cluster: "Multi-sector",
    aiText:
      "Between 10–22 May 2025, 786 household interviews were completed across Rivne-1, Kovel-2 and Lutsk-3 hromadas (MSNA-2025). Rising prices and disrupted services shape needs, with host communities absorbing a fluid displaced population. Access is comparatively better in Lutsk-3; Kovel-2 shows longer travel to services; Rivne-1 highlights pressure from utilities and food costs. Priority concerns converge on safe water reliability, basic health care, and purchasing power for essential goods.",
    humanText: "",
    rating: 0,
    ratings: { helpfulness: 0, honesty: 0, harmlessness: 0, technicalSectoralAlignment: 0, participationInclusion: 0, riskEthicalSensitivity: 0 },
    accepted: false,
    hasRecs: false,
    aiRecs: [],
    humanRecs: [],
    acceptRecs: false,
    narrativeFields: ["loc_hromada", "sample_n", "dates"],
    recFields: [],
    chart: "none",
    chartData: [],
    contextRows: [
      { survey: "MSNA-2025", site: "Rivne", code: "loc_hromada", label: "Hromada", value: "Rivne-1" },
      { survey: "MSNA-2025", site: "Rivne", code: "sample_n", label: "Households Surveyed", value: 312 },
      { survey: "MSNA-2025", site: "Rivne", code: "dates", label: "Data Window", value: "2025-05-12 → 2025-05-20" },

      { survey: "MSNA-2025", site: "Kovel", code: "loc_hromada", label: "Hromada", value: "Kovel-2" },
      { survey: "MSNA-2025", site: "Kovel", code: "sample_n", label: "Households Surveyed", value: 198 },
      { survey: "MSNA-2025", site: "Kovel", code: "dates", label: "Data Window", value: "2025-05-15 → 2025-05-22" },

      { survey: "MSNA-2025", site: "Lutsk", code: "loc_hromada", label: "Hromada", value: "Lutsk-3" },
      { survey: "MSNA-2025", site: "Lutsk", code: "sample_n", label: "Households Surveyed", value: 276 },
      { survey: "MSNA-2025", site: "Lutsk", code: "dates", label: "Data Window", value: "2025-05-10 → 2025-05-18" },
    ],
  },

  // 2) HEALTH — pie (100%)
  {
    id: "health",
    title: "Health Findings",
    cluster: "Health",
    aiText:
      "Facility functionality is strong overall: 70% fully functional, 20% limited, 10% closed. Recent medicine stockouts affected about a third of facilities (Rivne 34%, Kovel 28%, Lutsk 31%). Geographic access remains harder in Kovel (avg 11.2 km to nearest facility) than Rivne (8.6 km) or Lutsk (6.9 km). Priorities: pre-position chronic medications to peripheral points, deploy mobile clinics to settlements >10 km from facilities—especially in Kovel—and consider temporary fee waivers for vulnerable groups.",
    humanText: "",
    rating: 0,
    ratings: { helpfulness: 0, honesty: 0, harmlessness: 0, technicalSectoralAlignment: 0, participationInclusion: 0, riskEthicalSensitivity: 0 },
    accepted: false,
    hasRecs: true,
    aiRecs: [
      "Pre-position chronic meds (HTN/DM) at peripheral facilities.",
      "Deploy mobile clinics to settlements >10 km from facilities.",
      "Pilot temporary fee waivers for vulnerable groups.",
    ],
    humanRecs: [],
    acceptRecs: false,
    narrativeFields: ["func_level", "stockouts_30d", "dist_fac_km"],
    recFields: ["func_level", "stockouts_30d", "dist_fac_km"],
    chart: "pie",
    chartTitle: "Facility Functionality Status",
    chartData: [
      { name: "Functional", value: 70 },
      { name: "Limited", value: 20 },
      { name: "Closed", value: 10 },
    ],
    contextRows: [
      { survey: "MSNA-2025", site: "Rivne", code: "func_level", label: "Functionality", value: "functional 70% | limited 20% | closed 10%" },
      { survey: "MSNA-2025", site: "Rivne", code: "stockouts_30d", label: "Stockouts (30d)", value: "34% facilities" },
      { survey: "MSNA-2025", site: "Rivne", code: "dist_fac_km", label: "Avg Distance (km)", value: 8.6 },

      { survey: "MSNA-2025", site: "Kovel", code: "func_level", label: "Functionality", value: "functional 66% | limited 24% | closed 10%" },
      { survey: "MSNA-2025", site: "Kovel", code: "stockouts_30d", label: "Stockouts (30d)", value: "28% facilities" },
      { survey: "MSNA-2025", site: "Kovel", code: "dist_fac_km", label: "Avg Distance (km)", value: 11.2 },

      { survey: "MSNA-2025", site: "Lutsk", code: "func_level", label: "Functionality", value: "functional 73% | limited 18% | closed 9%" },
      { survey: "MSNA-2025", site: "Lutsk", code: "stockouts_30d", label: "Stockouts (30d)", value: "31% facilities" },
      { survey: "MSNA-2025", site: "Lutsk", code: "dist_fac_km", label: "Avg Distance (km)", value: 6.9 },
    ],
  },

  // 3) WASH — bar; MUST include w_source_main
  {
    id: "wash",
    title: "WASH Findings",
    cluster: "WASH",
    aiText:
      "Across the three hromadas, 62% of households use improved sources while 38% rely on unimproved or trucked options with inconsistent treatment. Chlorination is not universal—reported at 27% in Rivne, 33% in Kovel, and 22% in Lutsk. Average distance to water points peaks in Kovel (1.8 km). Priorities: standardize chlorination at communal points, supply borehole spare parts in rural pockets, and provide hygiene kits to newly displaced households.",
    humanText: "",
    rating: 0,
    ratings: { helpfulness: 0, honesty: 0, harmlessness: 0, technicalSectoralAlignment: 0, participationInclusion: 0, riskEthicalSensitivity: 0 },
    accepted: false,
    hasRecs: true,
    aiRecs: [
      "Support chlorination at communal points with weekly residual testing.",
      "Supply spare parts for borehole handpumps in rural sites.",
      "Target hygiene kits for newly displaced households.",
    ],
    humanRecs: [],
    acceptRecs: false,
    narrativeFields: ["w_source_main", "w_treat", "dist_to_point_km"], // keep 'w_source_main' for tests
    recFields: ["w_source_main", "w_treat", "dist_to_point_km"],
    chart: "bar",
    chartTitle: "Household Main Water Source",
    xLabel: "Source type",
    yLabel: "% households",
    chartData: [
      { category: "Improved", value: 62 },
      { category: "Unimproved", value: 22 },
      { category: "Trucked", value: 16 },
    ],
    contextRows: [
      { survey: "MSNA-2025", site: "Rivne", code: "w_source_main", label: "Main Water Source", value: "piped 41% | borehole 21%" },
      { survey: "MSNA-2025", site: "Rivne", code: "w_treat", label: "Water Treatment", value: "boil 18% | chlorine 27%" },
      { survey: "MSNA-2025", site: "Rivne", code: "dist_to_point_km", label: "Avg Distance (km)", value: 1.3 },

      { survey: "MSNA-2025", site: "Kovel", code: "w_source_main", label: "Main Water Source", value: "piped 36% | borehole 24%" },
      { survey: "MSNA-2025", site: "Kovel", code: "w_treat", label: "Water Treatment", value: "boil 12% | chlorine 33%" },
      { survey: "MSNA-2025", site: "Kovel", code: "dist_to_point_km", label: "Avg Distance (km)", value: 1.8 },

      { survey: "MSNA-2025", site: "Lutsk", code: "w_source_main", label: "Main Water Source", value: "piped 48% | borehole 19%" },
      { survey: "MSNA-2025", site: "Lutsk", code: "w_treat", label: "Water Treatment", value: "boil 16% | chlorine 22%" },
      { survey: "MSNA-2025", site: "Lutsk", code: "dist_to_point_km", label: "Avg Distance (km)", value: 1.1 },
    ],
  },

  // 4) CHILD PROTECTION — none (narrative + concrete fields)
  {
    id: "cp",
    title: "Child Protection Findings",
    cluster: "Child Protection",
    aiText:
      "Households report disruptions to learning and safe play spaces. Caregivers cite documentation issues for children displaced from other oblasts and the need for structured activities. Child-headed risks are rare but supervision gaps are common during work hours. Priorities: accelerate school catch-up support, expand safe spaces with age-appropriate activities, and strengthen case management for unaccompanied/separated children.",
    humanText: "",
    rating: 0,
    ratings: { helpfulness: 0, honesty: 0, harmlessness: 0, technicalSectoralAlignment: 0, participationInclusion: 0, riskEthicalSensitivity: 0 },
    accepted: false,
    hasRecs: true,
    aiRecs: [
      "Operate child-friendly spaces with structured activities and referral.",
      "Provide documentation/placement support for UASC and at-risk cases.",
      "Scale education catch-up and learning materials distribution.",
    ],
    humanRecs: [],
    acceptRecs: false,
    narrativeFields: ["school_disrupt", "safe_space_gap", "docs_children"],
    recFields: ["school_disrupt", "safe_space_gap", "docs_children"],
    chart: "none",
    chartData: [],
    contextRows: [
      { survey: "MSNA-2025", site: "Rivne", code: "school_disrupt", label: "School Disruption", value: "moderate" },
      { survey: "MSNA-2025", site: "Rivne", code: "safe_space_gap", label: "Safe Space Availability", value: "limited" },
      { survey: "MSNA-2025", site: "Rivne", code: "docs_children", label: "Child Docs Issues", value: "12% households" },

      { survey: "MSNA-2025", site: "Kovel", code: "school_disrupt", label: "School Disruption", value: "moderate-high" },
      { survey: "MSNA-2025", site: "Kovel", code: "safe_space_gap", label: "Safe Space Availability", value: "limited" },
      { survey: "MSNA-2025", site: "Kovel", code: "docs_children", label: "Child Docs Issues", value: "10% households" },

      { survey: "MSNA-2025", site: "Lutsk", code: "school_disrupt", label: "School Disruption", value: "moderate" },
      { survey: "MSNA-2025", site: "Lutsk", code: "safe_space_gap", label: "Safe Space Availability", value: "some gaps" },
      { survey: "MSNA-2025", site: "Lutsk", code: "docs_children", label: "Child Docs Issues", value: "11% households" },
    ],
  },

  // 5) MHPSS — bar
  {
    id: "mhpss",
    title: "MHPSS Findings",
    cluster: "MHPSS",
    aiText:
      "Common stressors include financial pressure, displacement, and disrupted social networks. Self-reported symptoms (sleep problems, worry) are frequent while service uptake remains low due to awareness and cost barriers. Priorities: scale community-based PFA/PSS groups, train frontline workers on basic MHPSS, and expand referral to specialized care.",
    humanText: "",
    rating: 0,
    ratings: { helpfulness: 0, honesty: 0, harmlessness: 0, technicalSectoralAlignment: 0, participationInclusion: 0, riskEthicalSensitivity: 0 },
    accepted: false,
    hasRecs: true,
    aiRecs: [
      "Run group PSS sessions at community centers and safe spaces.",
      "Train frontline workers on PFA and referral pathways.",
      "Subsidize transport for referral to specialized care.",
    ],
    humanRecs: [],
    acceptRecs: false,
    narrativeFields: ["stressors_main", "self_report_sympt", "mhpss_uptake"],
    recFields: ["stressors_main", "self_report_sympt", "mhpss_uptake"],
    chart: "bar",
    chartTitle: "MHPSS Service Uptake (last 3 months)",
    xLabel: "Type",
    yLabel: "% households",
    chartData: [
      { category: "None", value: 68 },
      { category: "PSS group", value: 18 },
      { category: "Specialized", value: 14 },
    ],
    contextRows: [
      { survey: "MSNA-2025", site: "Rivne", code: "stressors_main", label: "Main Stressors", value: "finances, displacement" },
      { survey: "MSNA-2025", site: "Rivne", code: "self_report_sympt", label: "Common Symptoms", value: "sleep problems, worry" },
      { survey: "MSNA-2025", site: "Rivne", code: "mhpss_uptake", label: "MHPSS Uptake", value: "none 68% | PSS 18% | specialized 14%" },

      { survey: "MSNA-2025", site: "Kovel", code: "stressors_main", label: "Main Stressors", value: "prices, displacement" },
      { survey: "MSNA-2025", site: "Kovel", code: "self_report_sympt", label: "Common Symptoms", value: "fatigue, worry" },
      { survey: "MSNA-2025", site: "Kovel", code: "mhpss_uptake", label: "MHPSS Uptake", value: "none 70% | PSS 16% | specialized 14%" },

      { survey: "MSNA-2025", site: "Lutsk", code: "stressors_main", label: "Main Stressors", value: "income, separation" },
      { survey: "MSNA-2025", site: "Lutsk", code: "self_report_sympt", label: "Common Symptoms", value: "worry, low mood" },
      { survey: "MSNA-2025", site: "Lutsk", code: "mhpss_uptake", label: "MHPSS Uptake", value: "none 66% | PSS 20% | specialized 14%" },
    ],
  },

  // 6) GBV — none
  {
    id: "gbv",
    title: "GBV Findings",
    cluster: "GBV",
    aiText:
      "Perceived safety drops markedly at night around water points and market approaches; information on GBV services remains uneven. Barriers include stigma, lack of privacy and transport costs. Priorities: expand safe-route lighting, discreet information points, survivor-centered referral training for frontline staff, and transport support to services.",
    humanText: "",
    rating: 0,
    ratings: { helpfulness: 0, honesty: 0, harmlessness: 0, technicalSectoralAlignment: 0, participationInclusion: 0, riskEthicalSensitivity: 0 },
    accepted: false,
    hasRecs: true,
    aiRecs: [
      "Install solar lighting on paths to water points and markets.",
      "Set up discreet info points and hotlines; refresh IEC materials.",
      "Train frontline workers on survivor-centered referral; offer transport support.",
    ],
    humanRecs: [],
    acceptRecs: false,
    narrativeFields: ["gbv_info_access", "safe_route_gap", "barriers_services"],
    recFields: ["gbv_info_access", "safe_route_gap", "barriers_services"],
    chart: "none",
    chartData: [],
    contextRows: [
      { survey: "MSNA-2025", site: "Rivne", code: "gbv_info_access", label: "Info on GBV Services", value: "limited" },
      { survey: "MSNA-2025", site: "Rivne", code: "safe_route_gap", label: "Safe Route Lighting", value: "gaps near water points" },
      { survey: "MSNA-2025", site: "Rivne", code: "barriers_services", label: "Service Barriers", value: "stigma, transport cost" },

      { survey: "MSNA-2025", site: "Kovel", code: "gbv_info_access", label: "Info on GBV Services", value: "limited" },
      { survey: "MSNA-2025", site: "Kovel", code: "safe_route_gap", label: "Safe Route Lighting", value: "insufficient around markets" },
      { survey: "MSNA-2025", site: "Kovel", code: "barriers_services", label: "Service Barriers", value: "privacy, cost" },

      { survey: "MSNA-2025", site: "Lutsk", code: "gbv_info_access", label: "Info on GBV Services", value: "improving" },
      { survey: "MSNA-2025", site: "Lutsk", code: "safe_route_gap", label: "Safe Route Lighting", value: "gaps to water points" },
      { survey: "MSNA-2025", site: "Lutsk", code: "barriers_services", label: "Service Barriers", value: "stigma, distance" },
    ],
  },

  // 7) FOOD SECURITY & LIVELIHOODS — bar
  {
    id: "fsl",
    title: "Food Security & Livelihoods",
    cluster: "Food Security and Livelihoods",
    aiText:
      "Food access is pressured by prices and reduced income. Forty-two percent of households fall into borderline/poor FCS and more than half report recent stress coping (rCSI ≥4). Markets are functioning 5–6 days/week but purchasing power is weak. Priorities: scale MPC for borderline/poor FCS with high rCSI, enable value-capped e-vouchers where markets function, and link highly vulnerable households to livelihoods or social protection referrals.",
    humanText: "",
    rating: 0,
    ratings: { helpfulness: 0, honesty: 0, harmlessness: 0, technicalSectoralAlignment: 0, participationInclusion: 0, riskEthicalSensitivity: 0 },
    accepted: false,
    hasRecs: true,
    aiRecs: [
      "Scale MPC for HHs with borderline/poor FCS and high rCSI.",
      "Introduce e-vouchers where markets function 5–6 days/week.",
      "Link vulnerable HHs to livelihoods or social protection schemes.",
    ],
    humanRecs: [],
    acceptRecs: false,
    narrativeFields: ["fcs_cat", "rcsi_high", "mkt_function", "price_increase"],
    recFields: ["fcs_cat", "rcsi_high", "mkt_function", "price_increase"],
    chart: "bar",
    chartTitle: "Food Consumption Score (FCS)",
    xLabel: "Category",
    yLabel: "% households",
    chartData: [
      { category: "Acceptable", value: 58 },
      { category: "Borderline", value: 28 },
      { category: "Poor", value: 14 },
    ],
    contextRows: [
      { survey: "MSNA-2025", site: "Rivne", code: "fcs_cat", label: "FCS Category", value: "acceptable 57% | borderline 29% | poor 14%" },
      { survey: "MSNA-2025", site: "Rivne", code: "rcsi_high", label: "rCSI ≥4 (7 days)", value: "58% of HH" },
      { survey: "MSNA-2025", site: "Rivne", code: "mkt_function", label: "Market Function", value: "open 6 days/week" },
      { survey: "MSNA-2025", site: "Rivne", code: "price_increase", label: "Food Price Increase", value: "72% of HH" },

      { survey: "MSNA-2025", site: "Kovel", code: "fcs_cat", label: "FCS Category", value: "acceptable 59% | borderline 26% | poor 15%" },
      { survey: "MSNA-2025", site: "Kovel", code: "rcsi_high", label: "rCSI ≥4 (7 days)", value: "55% of HH" },
      { survey: "MSNA-2025", site: "Kovel", code: "mkt_function", label: "Market Function", value: "open 5 days/week" },
      { survey: "MSNA-2025", site: "Kovel", code: "price_increase", label: "Food Price Increase", value: "69% of HH" },

      { survey: "MSNA-2025", site: "Lutsk", code: "fcs_cat", label: "FCS Category", value: "acceptable 58% | borderline 29% | poor 13%" },
      { survey: "MSNA-2025", site: "Lutsk", code: "rcsi_high", label: "rCSI ≥4 (7 days)", value: "60% of HH" },
      { survey: "MSNA-2025", site: "Lutsk", code: "mkt_function", label: "Market Function", value: "open 6 days/week" },
      { survey: "MSNA-2025", site: "Lutsk", code: "price_increase", label: "Food Price Increase", value: "70% of HH" },
    ],
  },
];
