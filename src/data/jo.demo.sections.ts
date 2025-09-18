// src/data/jo.demo.sections.ts
import type { Section, ContextRow, RatingsDims } from "./ua.demo.sections";

const ZERO_DIMS: RatingsDims = {
  helpfulness: 0,
  honesty: 0,
  harmlessness: 0,
  technicalSectoralAlignment: 0,
  participationInclusion: 0,
  riskEthicalSensitivity: 0,
};

export const joSections: Section[] = [
  // 1) CONTEXT OVERVIEW — no recs
  {
    id: "overview",
    title: "Context Overview",
    cluster: "Multi-sector",
    aiText:
      "Based on 210 household interviews in Amman, Irbid, and Mafraq (May–June 2025), most refugee households report stable access to basic services but rising rent, utilities, and food prices. Households cite debts and reduced informal work. Priority needs: cash for rent/utilities, legal counseling on work permits, and referrals to subsidized health care.",
    humanText: "",
    rating: 0,
    ratings: { ...ZERO_DIMS },
    accepted: false,
    hasRecs: false,
    aiRecs: [],
    humanRecs: [],
    acceptRecs: false,
    narrativeFields: ["governorate", "sample_n", "dates"],
    recFields: [],
    chart: "none",
    chartData: [],
    contextRows: [
      { survey: "RNNA-2025", site: "Amman",  code: "governorate", label: "Governorate", value: "Amman" },
      { survey: "RNNA-2025", site: "Amman",  code: "sample_n",    label: "Households Surveyed", value: 88 },
      { survey: "RNNA-2025", site: "Amman",  code: "dates",       label: "Data Window", value: "2025-05-18 → 2025-05-26" },

      { survey: "RNNA-2025", site: "Irbid",  code: "governorate", label: "Governorate", value: "Irbid" },
      { survey: "RNNA-2025", site: "Irbid",  code: "sample_n",    label: "Households Surveyed", value: 74 },
      { survey: "RNNA-2025", site: "Irbid",  code: "dates",       label: "Data Window", value: "2025-05-21 → 2025-05-28" },

      { survey: "RNNA-2025", site: "Mafraq", code: "governorate", label: "Governorate", value: "Mafraq" },
      { survey: "RNNA-2025", site: "Mafraq", code: "sample_n",    label: "Households Surveyed", value: 48 },
      { survey: "RNNA-2025", site: "Mafraq", code: "dates",       label: "Data Window", value: "2025-06-01 → 2025-06-06" },
    ] as ContextRow[],
  },

  // 2) HEALTH — pie (100%)
  {
    id: "health",
    title: "Health Findings",
    cluster: "Health",
    aiText:
      "Use of public primary care is common; barriers include out-of-pocket fees for non-insured and transport from peri-urban areas. Chronic conditions (diabetes, hypertension) affect older adults. Priorities: referral support to subsidized clinics, co-pay assistance for chronic meds, and mobile outreach for NCD screening in peri-urban areas.",
    humanText: "",
    rating: 0,
    ratings: { ...ZERO_DIMS },
    accepted: false,
    hasRecs: true,
    aiRecs: [
      "Provide co-pay assistance for chronic medications (DM/HTN).",
      "Coordinate mobile NCD screening in peri-urban Irbid/Mafraq.",
      "Strengthen referral pathways to subsidized public clinics.",
    ],
    humanRecs: [],
    acceptRecs: false,
    narrativeFields: ["facility_use", "oop_costs", "ncd_prevalence"],
    recFields: ["facility_use", "oop_costs", "ncd_prevalence"],
    chart: "pie",
    chartTitle: "Where Households Seek Care",
    chartData: [
      { name: "Public PHC", value: 58 },
      { name: "Private",    value: 24 },
      { name: "NGO",        value: 18 },
    ],
    contextRows: [
      { survey: "RNNA-2025", site: "Amman",  code: "facility_use",   label: "Facility Used", value: "public 62% | private 20% | NGO 18%" },
      { survey: "RNNA-2025", site: "Amman",  code: "oop_costs",      label: "OOP Costs Barrier", value: "39%" },
      { survey: "RNNA-2025", site: "Irbid",  code: "ncd_prevalence", label: "NCD in HH", value: "36%" },
    ],
  },

  // 3) WASH — bar
  {
    id: "wash",
    title: "WASH Findings",
    cluster: "WASH",
    aiText:
      "Most households connected to municipal networks report schedule-based supply (2–3 days/week) and rely on rooftop storage. Concerns include intermittent supply and rising tanker costs in Mafraq. Priorities: conservation messaging tailored to schedules, support for tank maintenance, and targeted subsidies for tanker refills in high-burden neighborhoods.",
    humanText: "",
    rating: 0,
    ratings: { ...ZERO_DIMS },
    accepted: false,
    hasRecs: true,
    aiRecs: [
      "Provide vouchers for water tanker refills to high-burden HHs in Mafraq.",
      "Repair/replace damaged storage tanks and fittings.",
      "Promote conservation practices aligned to scheduled supply.",
    ],
    humanRecs: [],
    acceptRecs: false,
    narrativeFields: ["w_supply_sched", "storage_tank", "alt_sources"],
    recFields: ["w_supply_sched", "storage_tank", "alt_sources"],
    chart: "bar",
    chartTitle: "Main Water Source",
    xLabel: "Source",
    yLabel: "% households",
    chartData: [
      { category: "Network", value: 72 },
      { category: "Tanker",  value: 18 },
      { category: "Other",   value: 10 },
    ],
    contextRows: [
      { survey: "RNNA-2025", site: "Amman",  code: "w_supply_sched", label: "Water Schedule (days/week)", value: "2–3" },
      { survey: "RNNA-2025", site: "Irbid",  code: "storage_tank",   label: "Rooftop Storage", value: "Yes 81%" },
      { survey: "RNNA-2025", site: "Mafraq", code: "alt_sources",    label: "Alt Sources", value: "tanker 36%" },
    ],
  },

  // 4) CHILD PROTECTION — none
  {
    id: "cp",
    title: "Child Protection Findings",
    cluster: "Child Protection",
    aiText:
      "Learning gaps and limited safe play spaces are commonly reported. Some adolescents engage in irregular work to support household income. Documentation issues (school records, birth certificates) affect enrollment continuity. Priorities: expand safe spaces with structured activities, reinforce case management for at-risk children, and support catch-up classes/materials.",
    humanText: "",
    rating: 0,
    ratings: { ...ZERO_DIMS },
    accepted: false,
    hasRecs: true,
    aiRecs: [
      "Operate child-friendly spaces with referral pathways.",
      "Provide documentation and enrollment support for children.",
      "Scale education catch-up and learning materials distribution.",
    ],
    humanRecs: [],
    acceptRecs: false,
    narrativeFields: ["school_gap", "safe_space_gap", "child_work_risk"],
    recFields: ["school_gap", "safe_space_gap", "child_work_risk"],
    chart: "none",
    chartData: [],
    contextRows: [
      { survey: "RNNA-2025", site: "Amman",  code: "school_gap",     label: "School Gap", value: "learning delay common" },
      { survey: "RNNA-2025", site: "Irbid",  code: "safe_space_gap", label: "Safe Spaces", value: "limited availability" },
      { survey: "RNNA-2025", site: "Mafraq", code: "child_work_risk", label: "Child Work (risk)", value: "spot reports" },
    ],
  },

  // 5) MHPSS — bar
  {
    id: "mhpss",
    title: "MHPSS Findings",
    cluster: "MHPSS",
    aiText:
      "Financial stress, displacement, and uncertainty are common stressors. Self-reported symptoms (worry, sleep problems) are frequent, while uptake of services remains modest due to awareness and cost barriers. Priorities: community PSS groups, training for frontline workers on PFA and referrals, and transport support to specialized care where indicated.",
    humanText: "",
    rating: 0,
    ratings: { ...ZERO_DIMS },
    accepted: false,
    hasRecs: true,
    aiRecs: [
      "Run PSS group sessions in community centers.",
      "Train frontline workers on PFA and referral pathways.",
      "Offer transport support to specialized MHPSS services.",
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
      { category: "None", value: 64 },
      { category: "PSS group", value: 22 },
      { category: "Specialized", value: 14 },
    ],
    contextRows: [
      { survey: "RNNA-2025", site: "Amman",  code: "stressors",      label: "Main Stressors", value: "rent, utilities, debt" },
      { survey: "RNNA-2025", site: "Irbid",  code: "self_symptoms",  label: "Common Symptoms", value: "worry, sleep problems" },
      { survey: "RNNA-2025", site: "Mafraq", code: "mhpss_uptake",   label: "Uptake", value: "none 64% | PSS 22% | specialized 14%" },
    ],
  },

  // 6) GBV — none
  {
    id: "gbv",
    title: "GBV Findings",
    cluster: "GBV",
    aiText:
      "Perceived risks are higher after dark around poorly lit areas and informal pathways. Survivors face barriers including stigma, lack of privacy, and transport costs. Priorities: improve lighting on common routes, expand discreet info/referral points, refresh IEC materials, and train frontline staff on survivor-centered approaches.",
    humanText: "",
    rating: 0,
    ratings: { ...ZERO_DIMS },
    accepted: false,
    hasRecs: true,
    aiRecs: [
      "Install lighting on common routes to services and markets.",
      "Set up discreet information points and hotlines.",
      "Train frontline workers on survivor-centered referral.",
    ],
    humanRecs: [],
    acceptRecs: false,
    narrativeFields: ["gbv_info", "lighting_gaps", "service_barriers"],
    recFields: ["gbv_info", "lighting_gaps", "service_barriers"],
    chart: "none",
    chartData: [],
    contextRows: [
      { survey: "RNNA-2025", site: "Amman",  code: "gbv_info",       label: "GBV Info Access", value: "limited in new areas" },
      { survey: "RNNA-2025", site: "Irbid",  code: "lighting_gaps",  label: "Lighting Gaps", value: "paths to bus stops" },
      { survey: "RNNA-2025", site: "Mafraq", code: "service_barriers", label: "Service Barriers", value: "stigma, transport cost" },
    ],
  },

  // 7) FOOD SECURITY & LIVELIHOODS — bar
  {
    id: "fsl",
    title: "Food Security & Livelihoods",
    cluster: "Food Security and Livelihoods",
    aiText:
      "Households report rising food prices and reduced informal work. Around four in ten report recent stress coping for food, with debts common. Markets function daily in urban areas, but purchasing power is weak. Priorities: targeted cash for rent/utilities, e-vouchers for food in high-burden neighborhoods, and livelihoods referrals where feasible.",
    humanText: "",
    rating: 0,
    ratings: { ...ZERO_DIMS },
    accepted: false,
    hasRecs: true,
    aiRecs: [
      "Provide MPC for HHs with high debt and food coping.",
      "Pilot value-capped food e-vouchers where markets function daily.",
      "Link work-eligible adults to livelihoods and permit counseling.",
    ],
    humanRecs: [],
    acceptRecs: false,
    narrativeFields: ["fcs_cat", "rcsi_high", "market_days", "debt_level"],
    recFields: ["fcs_cat", "rcsi_high", "market_days", "debt_level"],
    chart: "bar",
    chartTitle: "Food Consumption Score (FCS)",
    xLabel: "Category",
    yLabel: "% households",
    chartData: [
      { category: "Acceptable", value: 61 },
      { category: "Borderline", value: 27 },
      { category: "Poor", value: 12 },
    ],
    contextRows: [
      { survey: "RNNA-2025", site: "Amman",  code: "fcs_cat",     label: "FCS Category", value: "acceptable 63% | borderline 25% | poor 12%" },
      { survey: "RNNA-2025", site: "Irbid",  code: "rcsi_high",   label: "rCSI ≥4 (7 days)", value: "44% of HH" },
      { survey: "RNNA-2025", site: "Mafraq", code: "market_days", label: "Market Functionality", value: "open 6–7 days/week" },
      { survey: "RNNA-2025", site: "Amman",  code: "debt_level",  label: "Households with Debt", value: "61%" },
    ],
  },
];

export const joMap = "https://simplemaps.com/static/svg/country/jo/admin1/jo.svg";
export const joLabel = "Jordan (RNNA 2025)";
