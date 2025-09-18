// src/data/car.demo.sections.ts
import type { Section, ContextRow, RatingsDims } from "./ua.demo.sections";

const ZERO_DIMS: RatingsDims = {
  helpfulness: 0,
  honesty: 0,
  harmlessness: 0,
  technicalSectoralAlignment: 0,
  participationInclusion: 0,
  riskEthicalSensitivity: 0,
};

export const carSections: Section[] = [
  // 1) CONTEXT OVERVIEW — no recs
  {
    id: "overview",
    title: "Context Overview",
    cluster: "Multi-sector",
    aiText:
      "Rapid assessments in Bangui, Bambari, and Bossangoa (April–May 2025; 184 HHs) indicate movement constraints, market disruptions, and seasonal spikes in acute malnutrition. Priority needs: safe water near settlements, basic health services with malaria/RUTF supplies, and cash or vouchers to stabilize food access.",
    humanText: "",
    rating: 0,
    ratings: { ...ZERO_DIMS },
    accepted: false,
    hasRecs: false,
    aiRecs: [],
    humanRecs: [],
    acceptRecs: false,
    narrativeFields: ["prefecture", "sample_n", "dates"],
    recFields: [],
    chart: "none",
    chartData: [],
    contextRows: [
      { survey: "RNA-2025", site: "Bangui",    code: "prefecture", label: "Prefecture", value: "Bangui" },
      { survey: "RNA-2025", site: "Bangui",    code: "sample_n",   label: "Households Surveyed", value: 76 },
      { survey: "RNA-2025", site: "Bangui",    code: "dates",      label: "Data Window", value: "2025-04-11 → 2025-04-18" },

      { survey: "RNA-2025", site: "Bambari",   code: "prefecture", label: "Prefecture", value: "Ouaka (Bambari)" },
      { survey: "RNA-2025", site: "Bambari",   code: "sample_n",   label: "Households Surveyed", value: 61 },
      { survey: "RNA-2025", site: "Bambari",   code: "dates",      label: "Data Window", value: "2025-04-20 → 2025-04-27" },

      { survey: "RNA-2025", site: "Bossangoa", code: "prefecture", label: "Prefecture", value: "Ouham (Bossangoa)" },
      { survey: "RNA-2025", site: "Bossangoa", code: "sample_n",   label: "Households Surveyed", value: 47 },
      { survey: "RNA-2025", site: "Bossangoa", code: "dates",      label: "Data Window", value: "2025-05-02 → 2025-05-08" },
    ] as ContextRow[],
  },

  // 2) HEALTH — pie (100%)
  {
    id: "health",
    title: "Health Findings",
    cluster: "Health",
    aiText:
      "Peripheral facilities report stockouts of malaria RDTs/ACTs and nutrition supplies. Distance and insecurity constrain care seeking, especially outside Bangui. Priorities: pre-position essential kits, reinforce nutrition pipeline ahead of the lean season, and operate mobile outreach with CHW support to remote sites.",
    humanText: "",
    rating: 0,
    ratings: { ...ZERO_DIMS },
    accepted: false,
    hasRecs: true,
    aiRecs: [
      "Pre-position malaria/NCD kits at peripheral facilities.",
      "Reinforce RUTF/RUSF pipeline before lean season.",
      "Deploy monthly mobile outreach with CHWs to remote villages.",
    ],
    humanRecs: [],
    acceptRecs: false,
    narrativeFields: ["func_level", "stockouts_30d", "dist_fac_km"],
    recFields: ["func_level", "stockouts_30d", "dist_fac_km"],
    chart: "pie",
    chartTitle: "Facility Functionality",
    chartData: [
      { name: "Functional", value: 61 },
      { name: "Limited",    value: 24 },
      { name: "Closed",     value: 15 },
    ],
    contextRows: [
      { survey: "RNA-2025", site: "Bangui",    code: "stockouts_30d", label: "Stockouts (30d)", value: "RDT/ACT, RUTF" },
      { survey: "RNA-2025", site: "Bambari",   code: "dist_fac_km",   label: "Avg Distance to Facility (km)", value: 9.8 },
      { survey: "RNA-2025", site: "Bossangoa", code: "func_level",    label: "Functionality", value: "functional 58% | limited 25% | closed 17%" },
    ],
  },

  // 3) WASH — bar
  {
    id: "wash",
    title: "WASH Findings",
    cluster: "WASH",
    aiText:
      "Communal boreholes face frequent downtime; during breakdowns households revert to surface sources. Chlorination practices are irregular. Priorities: repair and maintain handpumps, provide safe storage/chlorine, and train water committees for routine maintenance.",
    humanText: "",
    rating: 0,
    ratings: { ...ZERO_DIMS },
    accepted: false,
    hasRecs: true,
    aiRecs: [
      "Rehabilitate non-functional boreholes and supply spare parts.",
      "Provide chlorine tablets and safe storage containers.",
      "Train/refresh water committees on preventative maintenance.",
    ],
    humanRecs: [],
    acceptRecs: false,
    narrativeFields: ["borehole_fn", "surface_use", "chlorination"],
    recFields: ["borehole_fn", "surface_use", "chlorination"],
    chart: "bar",
    chartTitle: "Water Access & Reliance",
    xLabel: "Indicator",
    yLabel: "% households / points",
    chartData: [
      { category: "Functional BH", value: 54 },
      { category: "Non-functional", value: 21 },
      { category: "Surface reliance", value: 25 },
    ],
    contextRows: [
      { survey: "RNA-2025", site: "Bambari",   code: "borehole_fn",  label: "Borehole Status", value: "54% functional" },
      { survey: "RNA-2025", site: "Bossangoa", code: "surface_use",  label: "Surface Water Use", value: "27%" },
      { survey: "RNA-2025", site: "Bangui",    code: "chlorination", label: "Chlorination", value: "irregular" },
    ],
  },

  // 4) CHILD PROTECTION — none
  {
    id: "cp",
    title: "Child Protection Findings",
    cluster: "Child Protection",
    aiText:
      "Disrupted schooling, limited safe play spaces, and reports of hazardous work among adolescents are noted, particularly around informal sites. Priorities: child-friendly spaces with structured activities, case management for at-risk children, and support for school re-enrollment and materials.",
    humanText: "",
    rating: 0,
    ratings: { ...ZERO_DIMS },
    accepted: false,
    hasRecs: true,
    aiRecs: [
      "Operate child-friendly spaces with referral pathways.",
      "Provide school re-enrollment/documentation support.",
      "Monitor and mitigate hazardous child work through outreach.",
    ],
    humanRecs: [],
    acceptRecs: false,
    narrativeFields: ["school_gap", "safe_space_gap", "child_work_risk"],
    recFields: ["school_gap", "safe_space_gap", "child_work_risk"],
    chart: "none",
    chartData: [],
    contextRows: [
      { survey: "RNA-2025", site: "Bangui",    code: "school_gap",     label: "Schooling Gap", value: "interrupted attendance" },
      { survey: "RNA-2025", site: "Bambari",   code: "safe_space_gap", label: "Safe Spaces", value: "few, overcrowded" },
      { survey: "RNA-2025", site: "Bossangoa", code: "child_work_risk", label: "Child Work (risk)", value: "seasonal, informal" },
    ],
  },

  // 5) MHPSS — bar
  {
    id: "mhpss",
    title: "MHPSS Findings",
    cluster: "MHPSS",
    aiText:
      "Stress related to displacement, food insecurity, and violence is common; help-seeking is limited by awareness and distance. Priorities: community PSS groups, Psychological First Aid and referral training for frontline workers, and transport support to specialized services where indicated.",
    humanText: "",
    rating: 0,
    ratings: { ...ZERO_DIMS },
    accepted: false,
    hasRecs: true,
    aiRecs: [
      "Run PSS group sessions at community centers and sites.",
      "Train frontline staff on PFA and referral pathways.",
      "Provide transport vouchers to specialized services.",
    ],
    humanRecs: [],
    acceptRecs: false,
    narrativeFields: ["stressors", "self_symptoms", "mhpss_uptake"],
    recFields: ["stressors", "self_symptoms", "mhpss_uptake"],
    chart: "bar",
    chartTitle: "MHPSS Service Uptake (last 3 months)",
    xLabel: "Type",
    yLabel: "% households",
    chartData: [
      { category: "None", value: 68 },
      { category: "PSS group", value: 20 },
      { category: "Specialized", value: 12 },
    ],
    contextRows: [
      { survey: "RNA-2025", site: "Bangui",    code: "stressors",     label: "Main Stressors", value: "food, displacement, violence" },
      { survey: "RNA-2025", site: "Bambari",   code: "self_symptoms", label: "Common Symptoms", value: "worry, poor sleep" },
      { survey: "RNA-2025", site: "Bossangoa", code: "mhpss_uptake",  label: "Uptake", value: "none 68% | PSS 20% | specialized 12%" },
    ],
  },

  // 6) GBV — none
  {
    id: "gbv",
    title: "GBV Findings",
    cluster: "GBV",
    aiText:
      "Risks are higher around water points and market routes after dark; barriers include stigma, lack of privacy, and distance to services. Priorities: lighting near water points, discreet information/referral points, survivor-centered training for frontline workers, and transport assistance where needed.",
    humanText: "",
    rating: 0,
    ratings: { ...ZERO_DIMS },
    accepted: false,
    hasRecs: true,
    aiRecs: [
      "Install solar lighting on routes to water points and markets.",
      "Set up discreet info/referral points and hotlines.",
      "Train staff on survivor-centered approaches and confidentiality.",
    ],
    humanRecs: [],
    acceptRecs: false,
    narrativeFields: ["gbv_info", "lighting_gaps", "service_barriers"],
    recFields: ["gbv_info", "lighting_gaps", "service_barriers"],
    chart: "none",
    chartData: [],
    contextRows: [
      { survey: "RNA-2025", site: "Bangui",    code: "gbv_info",       label: "GBV Info Access", value: "limited, inconsistent" },
      { survey: "RNA-2025", site: "Bambari",   code: "lighting_gaps",  label: "Lighting Gaps", value: "paths to water points" },
      { survey: "RNA-2025", site: "Bossangoa", code: "service_barriers", label: "Service Barriers", value: "stigma, distance" },
    ],
  },

  // 7) FOOD SECURITY & LIVELIHOODS — bar
  {
    id: "fsl",
    title: "Food Security & Livelihoods",
    cluster: "Food Security and Livelihoods",
    aiText:
      "Reduced income and seasonal price spikes constrain food access. Around half of households report stress coping for food, with debts common. Markets function intermittently outside Bangui. Priorities: targeted cash or vouchers, support to petty trade and agricultural inputs, and market-based assistance where supply is reliable.",
    humanText: "",
    rating: 0,
    ratings: { ...ZERO_DIMS },
    accepted: false,
    hasRecs: true,
    aiRecs: [
      "Provide cash or value-capped e-vouchers to HHs with borderline/poor food access.",
      "Support small livelihoods (petty trade) and ag inputs before planting.",
      "Coordinate with traders to ensure supply for voucher programs.",
    ],
    humanRecs: [],
    acceptRecs: false,
    narrativeFields: ["fcs_cat", "rcsi_high", "market_days", "price_increase"],
    recFields: ["fcs_cat", "rcsi_high", "market_days", "price_increase"],
    chart: "bar",
    chartTitle: "Food Consumption Score (FCS)",
    xLabel: "Category",
    yLabel: "% households",
    chartData: [
      { category: "Acceptable", value: 49 },
      { category: "Borderline", value: 32 },
      { category: "Poor",       value: 19 },
    ],
    contextRows: [
      { survey: "RNA-2025", site: "Bangui",    code: "fcs_cat",       label: "FCS Category", value: "acceptable 52% | borderline 30% | poor 18%" },
      { survey: "RNA-2025", site: "Bambari",   code: "rcsi_high",     label: "rCSI ≥4 (7 days)", value: "53% of HH" },
      { survey: "RNA-2025", site: "Bossangoa", code: "market_days",   label: "Market Functionality", value: "open 3–5 days/week" },
      { survey: "RNA-2025", site: "Bangui",    code: "price_increase",label: "Food Price Increase Reported", value: "71% of HH" },
    ],
  },
];

export const carMap =
  "https://brilliantmaps.com/wp-content/uploads/CT-map.jpg";
export const carLabel = "Central African Republic (RNA 2025)";
