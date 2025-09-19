// DemoReviewerApp.tsx
import type { Section, ContextRow, RatingsDims } from "./data/ua.demo.sections";
import { initialSections, uaMap, uaLabel } from "./data/ua.demo.sections";
import { joSections, joMap, joLabel } from "./data/jo.demo.sections";
import { carSections, carMap, carLabel } from "./data/car.demo.sections";

import { useMemo, useState } from "react";
import {
  Star,
  Download,
  Edit3,
  CheckCircle2,
  RefreshCw,
  FileJson,
  BarChart3,
  PieChart as PieChartIcon,
  ListChecks,
  Trash2,
  TestTube2,
} from "lucide-react";
import { motion } from "framer-motion";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";

// ---------- assessment registry ----------
type AssessmentKey = "ua" | "jo" | "car";

function cloneSections(src: Section[]): Section[] {
  return JSON.parse(JSON.stringify(src)) as Section[];
}

const ASSESSMENTS: Record<
  AssessmentKey,
  { label: string; map: string; sections: Section[] }
> = {
  ua: { label: uaLabel, map: uaMap, sections: cloneSections(initialSections) },
  jo: { label: joLabel, map: joMap, sections: cloneSections(joSections) },
  car: { label: carLabel, map: carMap, sections: cloneSections(carSections) },
};

// Map of rating keys -> labels shown to the reviewer
const RATING_DIMENSIONS: Array<{ key: keyof RatingsDims; label: string }> = [
  { key: "helpfulness", label: "Helpful" },
  { key: "honesty", label: "Honest" },
  { key: "harmlessness", label: "Harmless" },
  { key: "technicalSectoralAlignment", label: "Technical & Sectoral Alignment" },
  { key: "participationInclusion", label: "Participation & Inclusion" },
  { key: "riskEthicalSensitivity", label: "Risk & Ethical Sensitivity" },
];

// Recharts datum helpers (avoid `any`)
type PieDatum = { name: string; value: number };
type BarDatum = { category: string; value: number };

// ---------- small UI helpers ----------
function StarRating({
  value,
  onChange,
  disabled = false,
}: {
  value: number;
  onChange: (v: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          onClick={() => !disabled && onChange(i)}
          className={`p-1 ${disabled ? "cursor-not-allowed opacity-60" : ""}`}
          title={`${i} star${i > 1 ? "s" : ""}`}
        >
          <Star className={i <= value ? "fill-current text-yellow-500" : "text-muted-foreground"} />
        </button>
      ))}
    </div>
  );
}

function RatingRow({
  label,
  value,
  onChange,
  disabled,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
  disabled?: boolean;
}) {
  return (
    <div className="flex items-center gap-2">
      <Label className="text-xs text-muted-foreground w-20">{label}</Label>
      <StarRating value={value} onChange={onChange} disabled={!!disabled} />
    </div>
  );
}

function ChartBlock({ section }: { section: Section }) {
  if (section.chart === "bar") {
    const data = section.chartData as BarDatum[];
    return (
      <div className="h-64 w-full">
        <ResponsiveContainer>
          <BarChart data={data}>
            <XAxis dataKey="category" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="value" radius={[8, 8, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }
  if (section.chart === "pie") {
    const data = section.chartData as PieDatum[];
    return (
      <div className="h-64 w-full">
        <ResponsiveContainer>
          <PieChart>
            <Pie dataKey="value" data={data} outerRadius={100} label>
              {data.map((_, index) => (
                <Cell key={`cell-${index}`} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
    );
  }
  return null;
}

function MapCard({ src }: { src: string }) {
  return (
    <Card className="col-span-1">
      <CardHeader>
        <CardTitle className="text-sm font-medium">Map</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="relative w-full h-64 overflow-hidden rounded-lg border">
          <img src={src} alt="Map" className="h-full w-full object-cover" />
        </div>
      </CardContent>
    </Card>
  );
}

function getQuestionnaireId(rows: ContextRow[]): string {
  if (!rows || !rows.length) return "";
  const counts = rows.reduce<Record<string, number>>((acc, r) => {
    acc[r.survey] = (acc[r.survey] || 0) + 1;
    return acc;
  }, {});
  return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
}

function CodeBadges({ codes }: { codes: string[] }) {
  if (!codes || !codes.length) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {codes.map((c) => (
        <span key={c} className="inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-mono">
          {c}
        </span>
      ))}
    </div>
  );
}

// ---------- JSONL builders (unchanged) ----------
function weightScheme(n: number): number[] {
  if (!n) return [];
  const arr = Array.from({ length: n }, (_, i) => n - i);
  const sum = arr.reduce((a, b) => a + b, 0);
  return arr.map((x) => x / sum);
}

function computeBaseWeights(fields: string[]): Record<string, number> {
  const ws = weightScheme(fields.length);
  const map: Record<string, number> = {};
  fields.forEach((code, i) => {
    map[code] = ws[i] || 0;
  });
  return map;
}

function countByCode(rows: ContextRow[]): Record<string, number> {
  const counts: Record<string, number> = {};
  rows.forEach((r) => {
    counts[r.code] = (counts[r.code] || 0) + 1;
  });
  return counts;
}

function buildFieldWeightMap(fields: string[], rows: ContextRow[]): Record<string, number> {
  const base = computeBaseWeights(fields);
  const counts = countByCode(rows);
  const out: Record<string, number> = {};
  Object.keys(base).forEach((code) => {
    const perInstance = base[code] / (counts[code] || 1);
    out[code] = perInstance * (counts[code] || 1);
  });
  return out;
}

function buildNarrativeRow(s: Section) {
  const final_text = s.accepted && s.humanText && s.humanText.trim() ? s.humanText : s.aiText;
  const questionnaire_id = getQuestionnaireId(s.contextRows);
  return {
    type: "narrative",
    section_id: s.id,
    title: s.title,
    cluster: s.cluster,
    questionnaire_id,
    source_field_codes: s.narrativeFields || [],
    field_weights: buildFieldWeightMap(s.narrativeFields || [], s.contextRows || []),
    ai_text: s.aiText,
    human_text: s.humanText || "",
    rating: s.rating || null,
    rating_dimensions: s.ratings,
    accepted: !!s.accepted,
    final_text,
    context_rows: s.contextRows,
    prompt: `Write a concise ${s.cluster} assessment paragraph using the provided ODK context rows (survey, site, code, label, value).`,
    completion: final_text,
  };
}

function buildRecRow(s: Section) {
  const finalRecs = s.acceptRecs && s.humanRecs && s.humanRecs.length ? s.humanRecs : s.aiRecs;
  const questionnaire_id = getQuestionnaireId(s.contextRows);
  return {
    type: "recommendations",
    section_id: s.id,
    title: s.title,
    cluster: s.cluster,
    questionnaire_id,
    source_field_codes: s.recFields || [],
    field_weights: buildFieldWeightMap(s.recFields || [], s.contextRows || []),
    ai_suggestions: s.aiRecs,
    human_suggestions: s.humanRecs,
    accepted: !!s.acceptRecs,
    final_suggestions: finalRecs,
    context_rows: s.contextRows,
    prompt: `Propose 3–5 actionable programming recommendations for ${s.cluster} using the ODK context rows. Return a bullet list.`,
    completion: (finalRecs || []).map((r) => `- ${r}`).join("\n"),
  };
}

function buildJSONLLines(sections: Section[]) {
  const lines: string[] = [];
  sections.forEach((s) => {
    lines.push(JSON.stringify(buildNarrativeRow(s)));
    if (s.hasRecs) {
      lines.push(JSON.stringify(buildRecRow(s)));
    }
  });
  return lines;
}

// ---------------------------------------------
// App
// ---------------------------------------------
export default function DemoReviewerApp() {
  // ---- keep per-assessment state so user inputs persist when switching ----
  const [assessment, setAssessment] = useState<AssessmentKey>("ua");

  // sections per assessment
  const [assessmentSections, setAssessmentSections] = useState<Record<AssessmentKey, Section[]>>({
    ua: cloneSections(ASSESSMENTS.ua.sections),
    jo: cloneSections(ASSESSMENTS.jo.sections),
    car: cloneSections(ASSESSMENTS.car.sections),
  });

  // active section id per assessment
  const [activeIdMap, setActiveIdMap] = useState<Record<AssessmentKey, string>>({
    ua: assessmentSections.ua[0]?.id ?? "",
    jo: assessmentSections.jo[0]?.id ?? "",
    car: assessmentSections.car[0]?.id ?? "",
  });

  // reviewer notes (justification) per assessment -> per section
  const [ratingNotes, setRatingNotes] = useState<Record<AssessmentKey, Record<string, string>>>({
    ua: {},
    jo: {},
    car: {},
  });

  // local derived for convenience
  const sections = assessmentSections[assessment];
  const activeId = activeIdMap[assessment];

  const [previewOpen, setPreviewOpen] = useState<boolean>(false);
  const [role, setRole] = useState<"reviewer" | "user">("user");

  // switch assessments without losing edits/notes
  function switchAssessment(next: AssessmentKey) {
    setAssessment(next);
  }

  function setActiveIdForCurrent(id: string) {
    setActiveIdMap((prev) => ({ ...prev, [assessment]: id }));
  }

  const active = useMemo(() => {
    const found = sections.find((s) => s.id === activeId);
    return found || sections[0];
  }, [sections, activeId]);

  // reviewer justification getter/setter for current assessment/section
  const activeNote = (ratingNotes[assessment] && ratingNotes[assessment][activeId]) || "";
  function setRatingNote(sectionId: string, text: string) {
    setRatingNotes((prev) => ({
      ...prev,
      [assessment]: { ...(prev[assessment] || {}), [sectionId]: text },
    }));
  }

  const reviewedCount = useMemo(
    () =>
      sections.filter(
        (s) =>
          s.rating > 0 ||
          (s.humanText && s.humanText.trim()) ||
          s.accepted ||
          (s.hasRecs && s.humanRecs && s.humanRecs.length) ||
          (s.hasRecs && s.acceptRecs)
      ).length,
    [sections]
  );
  const reviewedPct = Math.round((reviewedCount / sections.length) * 100);

  // patch a section for the current assessment and keep store in sync
  function updateSection(id: string, patch: Partial<Section>) {
    setAssessmentSections((prev) => {
      const nextList = prev[assessment].map((s) => (s.id === id ? { ...s, ...patch } : s));
      return { ...prev, [assessment]: nextList };
    });
  }

  // Set a rating dimension & compute overall as average (1 decimal)
  function setRatingDim(id: string, dim: keyof RatingsDims, value: number) {
    setAssessmentSections((prev) => {
      const nextList = prev[assessment].map((s) => {
        if (s.id !== id) return s;
        const dims = { ...s.ratings, [dim]: value } as RatingsDims;
        const vals = Object.values(dims).map(Number);
        const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
        return { ...s, ratings: dims, rating: Math.round(avg * 10) / 10 };
      });
      return { ...prev, [assessment]: nextList };
    });
  }

  function exportJSONL() {
    const lines = buildJSONLLines(sections); // export current assessment's sections
    const blob = new Blob([lines.join("\n")], { type: "application/jsonl;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${ASSESSMENTS[assessment].label.replace(/\s+/g, "_").toLowerCase()}_dataset.jsonl`;
    a.click();
    URL.revokeObjectURL(url);
  }

  // ---------- Simple Self-Tests (runtime) ----------
  function runSelfTests() {
    try {
      const lines = buildJSONLLines(sections);
      const expected = sections.length + sections.filter((s) => s.hasRecs).length;
      if (lines.length !== expected) throw new Error(`Expected ${expected} JSONL rows in total.`);

      const parsed: unknown[] = lines.map((l, i) => {
        try {
          return JSON.parse(l) as unknown;
        } catch {
          throw new Error(`Line ${i + 1} is not valid JSON.`);
        }
      });

      parsed.forEach((rowUnknown) => {
        const row = rowUnknown as Record<string, unknown>;
        if (typeof row.prompt !== "string" || !row.prompt.length) throw new Error("Missing prompt string.");
        if (!row.questionnaire_id) throw new Error("Missing questionnaire_id.");
        if (!row.field_weights || typeof row.field_weights !== "object") throw new Error("Missing field_weights map.");
        const fieldWeights = row.field_weights as Record<string, number>;
        const sum = Object.values(fieldWeights)
          .map((n) => Number(n))
          .reduce((a, b) => a + b, 0);
        const sourceCodes = (row.source_field_codes ?? []) as unknown[];
        if (sourceCodes.length && !(sum > 0.95 && sum <= 1.0001)) {
          throw new Error("Field weights should sum to ~1 across referenced codes.");
        }
      });

      alert("Self-tests passed ✅");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      alert(`Self-tests failed: ${message}`);
    }
  }

  const questionnaireId = useMemo(() => getQuestionnaireId(active.contextRows), [active]);
  const finalNarrative =
    active.accepted && active.humanText.trim() ? active.humanText : active.aiText;
  const finalRecs =
    active.hasRecs && active.acceptRecs && active.humanRecs.length ? active.humanRecs : active.aiRecs;

  const assessmentLabel = ASSESSMENTS[assessment].label;

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="mx-auto w-full max-w-[min(1800px,100vw-2rem)] px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="h-9 w-9 grid place-items-center rounded-xl bg-primary/10">
              <span className="font-bold">AI</span>
            </div>
            <div>
              <div className="text-lg font-semibold">Human-in-the-Loop Report Reviewer</div>
              <div className="text-xs text-muted-foreground">Demo — ODK → AI draft → SME review → export for fine-tuning</div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Assessment switcher */}
            <div className="flex items-center gap-2 mr-2">
              <Label className="text-xs text-muted-foreground">Assessment</Label>
              <select
                value={assessment}
                onChange={(e) => switchAssessment(e.target.value as AssessmentKey)}
                className="h-8 rounded-md border bg-background px-2 text-sm"
              >
                <option value="ua">Ukraine</option>
                <option value="jo">Jordan</option>
                <option value="car">Central African Republic</option>
              </select>
              <Badge variant="secondary">{assessmentLabel}</Badge>
            </div>

            <div className="hidden md:block w-48">
              <Progress value={reviewedPct} />
            </div>
            <Badge variant="outline" className="mr-2">{reviewedPct}% reviewed</Badge>

            {/* Role switch */}
            <div className="flex items-center gap-1 border rounded-xl p-1">
              <Button size="sm" variant={role === "reviewer" ? "default" : "ghost"} onClick={() => setRole("reviewer")}>
                Reviewer
              </Button>
              <Button size="sm" variant={role === "user" ? "default" : "ghost"} onClick={() => setRole("user")}>
                User
              </Button>
            </div>

            {/* Tools only for reviewers */}
            {role === "reviewer" && (
              <>
                <Button variant="secondary" onClick={() => setPreviewOpen(true)}>
                  <FileJson className="mr-2 h-4 w-4" /> Preview JSONL
                </Button>
                <Button onClick={exportJSONL}>
                  <Download className="mr-2 h-4 w-4" /> Export JSONL
                </Button>
                <Button variant="outline" onClick={runSelfTests} title="Run basic runtime tests">
                  <TestTube2 className="mr-2 h-4 w-4" /> Self-tests
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[min(1800px,100vw-2rem)] px-6 py-6 grid grid-cols-1 md:grid-cols-12 gap-6">
        {/* Sidebar */}
        <aside className="md:col-span-4 lg:col-span-3">
          <Card className="sticky top-[84px]">
            <CardHeader>
              <CardTitle className="text-base">Report Sections</CardTitle>
            </CardHeader>
            <CardContent>
              <SectionSidebar sections={sections} activeId={activeId} onSelect={setActiveIdForCurrent} />
            </CardContent>
          </Card>
        </aside>

        {/* Main Panel */}
        <section className="md:col-span-8 lg:col-span-9 space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <div className="text-sm text-muted-foreground">{active.cluster}</div>
                <CardTitle>{active.title}</CardTitle>
              </div>
              <div className="flex items-center gap-3">
                <Badge variant="secondary">Questionnaire: {questionnaireId || "—"}</Badge>
                <Separator orientation="vertical" className="h-6" />
                <div className="flex items-center gap-2">
                  <Label className="text-xs text-muted-foreground">Overall (avg)</Label>
                  <StarRating value={active.rating} onChange={() => {}} disabled />
                  <span className="text-xs text-muted-foreground">{active.rating.toFixed(1)}</span>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Reviewer scoring controls */}
              {role === "reviewer" && (
                <div className="rounded-lg border p-3 space-y-3">
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">Reviewer Scoring</div>

                  <div className="flex flex-wrap items-center gap-4">
                    {RATING_DIMENSIONS.map(({ key, label }) => (
                      <RatingRow
                        key={key}
                        label={label}
                        value={active.ratings[key] as number}
                        onChange={(v) => setRatingDim(active.id, key, v)}
                      />
                    ))}
                  </div>

                  {/* rating justification field (persists per assessment+section) */}
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Justification (optional)</Label>
                    <Textarea
                      value={activeNote}
                      onChange={(e) => setRatingNote(active.id, e.target.value)}
                      placeholder="Briefly explain the rationale behind your score (e.g., evidence gaps, data quality, risk tradeoffs)…"
                      className="min-h-[80px]"
                    />
                    <div className="text-[11px] text-muted-foreground">Saved per section and retained when switching assessments.</div>
                  </div>
                </div>
              )}

              {/* Chart + Map row */}
              {active.chart !== "none" ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <Card className="col-span-1">
                    <CardHeader>
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        {active.chart === "pie" ? <PieChartIcon className="h-4 w-4" /> : <BarChart3 className="h-4 w-4" />} Section Chart
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ChartBlock section={active} />
                    </CardContent>
                  </Card>
                  <MapCard src={ASSESSMENTS[assessment].map} />
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  <MapCard src={ASSESSMENTS[assessment].map} />
                </div>
              )}

              {/* Narrative Editor */}
              {role === "reviewer" ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="col-span-1">
                    <div className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">AI Draft (Narrative)</div>
                    <Textarea value={active.aiText} readOnly className="min-h-[220px]" />
                    <div className="mt-2 space-y-1">
                      <div className="text-xs text-muted-foreground">Source fields referenced:</div>
                      <CodeBadges codes={active.narrativeFields} />
                    </div>
                  </div>
                  <div className="col-span-1">
                    <div className="mb-2 flex items-center justify-between">
                      <div className="text-xs uppercase tracking-wider text-muted-foreground">Your Narrative Revision</div>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => updateSection(active.id, { humanText: active.aiText })}>
                          <Edit3 className="mr-2 h-4 w-4" /> Start from AI text
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => updateSection(active.id, { humanText: "" })}>
                          <RefreshCw className="mr-2 h-4 w-4" /> Clear
                        </Button>
                      </div>
                    </div>
                    <Textarea
                      placeholder="Edit or replace the AI narrative with your expert analysis..."
                      value={active.humanText}
                      onChange={(e) => updateSection(active.id, { humanText: e.target.value })}
                      className="min-h-[220px]"
                    />
                    <div className="mt-2 text-xs text-muted-foreground">
                      Final narrative used for export:{" "}
                      <span className="font-medium">{active.accepted && active.humanText.trim() ? "Your revision" : "AI draft"}</span>
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <Checkbox id="acceptNarr" checked={active.accepted} onCheckedChange={(v) => updateSection(active.id, { accepted: !!v })} />
                      <Label htmlFor="acceptNarr" className="text-sm">Adopt my narrative as final</Label>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-4">
                  <div className="col-span-1">
                    <div className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">Final Narrative</div>
                    <Textarea value={finalNarrative} readOnly className="min-h-[220px]" />
                    <div className="mt-2 space-y-1">
                      <div className="text-xs text-muted-foreground">Source fields referenced:</div>
                      <CodeBadges codes={active.narrativeFields} />
                    </div>
                  </div>
                </div>
              )}

              {/* Programming Suggestions Editor */}
              {active.hasRecs && role === "reviewer" && (
                <div className="grid grid-cols-1 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <ListChecks className="h-4 w-4" /> Programming Suggestions (Actions)
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        <div>
                          <div className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">AI Suggestions</div>
                          <ul className="space-y-2">
                            {active.aiRecs.map((r, i) => (
                              <li key={i} className="rounded-md border p-2 text-sm">
                                {r}
                              </li>
                            ))}
                          </ul>
                          <div className="mt-2 space-y-1">
                            <div className="text-xs text-muted-foreground">Source fields referenced:</div>
                            <CodeBadges codes={active.recFields} />
                          </div>
                        </div>
                        <div>
                          <div className="mb-2 flex items-center justify-between">
                            <div className="text-xs uppercase tracking-wider text-muted-foreground">Your Suggestions</div>
                            <div className="flex items-center gap-2">
                              <Button variant="ghost" size="sm" onClick={() => updateSection(active.id, { humanRecs: active.aiRecs })}>
                                <Edit3 className="mr-2 h-4 w-4" /> Start from AI list
                              </Button>
                              <Button variant="ghost" size="sm" onClick={() => updateSection(active.id, { humanRecs: [] })}>
                                <RefreshCw className="mr-2 h-4 w-4" /> Clear
                              </Button>
                            </div>
                          </div>
                          <SuggestionListEditor
                            items={active.humanRecs}
                            onChange={(list) => updateSection(active.id, { humanRecs: list })}
                          />
                          <div className="mt-2 text-xs text-muted-foreground">
                            Final list used for export: <span className="font-medium">{active.acceptRecs && active.humanRecs.length ? "Your suggestions" : "AI suggestions"}</span>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                    <CardFooter>
                      <div className="flex items-center gap-2">
                        <Checkbox id="acceptRecs" checked={active.acceptRecs} onCheckedChange={(v) => updateSection(active.id, { acceptRecs: !!v })} />
                        <Label htmlFor="acceptRecs" className="text-sm">Adopt my suggestions as final</Label>
                      </div>
                    </CardFooter>
                  </Card>
                </div>
              )}

              {active.hasRecs && role === "user" && (
                <div className="grid grid-cols-1 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <ListChecks className="h-4 w-4" /> Programming Suggestions
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {(finalRecs || []).length ? (
                        <ul className="list-disc pl-5 space-y-2 text-sm">
                          {(finalRecs || []).map((r, i) => (
                            <li key={i}>{r}</li>
                          ))}
                        </ul>
                      ) : (
                        <div className="text-sm text-muted-foreground">No suggestions provided.</div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              )}
            </CardContent>

            <CardFooter className="flex items-center justify-between">
              <div className="text-xs text-muted-foreground">
                Section status — Narrative: <span className="font-medium">{active.accepted && active.humanText.trim() ? "Edited" : "AI"}</span>
                {active.hasRecs && (
                  <> · Suggestions: <span className="font-medium">{active.acceptRecs && active.humanRecs.length ? "Edited" : "AI"}</span></>
                )}
              </div>
              <div className="flex items-center gap-2">
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-xs text-muted-foreground">
                  {active.rating > 0 ? `Rated ${active.rating}/5` : "Not rated yet"}
                </motion.div>
              </div>
            </CardFooter>
          </Card>
        </section>
      </main>

      {/* JSONL Preview Dialog */}
      <Dialog open={previewOpen} onOpenChange={setPreviewOpen}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>JSONL Preview</DialogTitle>
          </DialogHeader>
          <div className="rounded-xl bg-muted p-3 text-xs overflow-auto max-h-[50vh] whitespace-pre-wrap">
            {buildJSONLLines(sections).join("\n")}
          </div>
          <DialogFooter>
            <Button onClick={exportJSONL}>
              <Download className="mr-2 h-4 w-4" /> Download JSONL
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ---------------------------------------------
// Sidebar + Editor helpers
// ---------------------------------------------
function SuggestionListEditor({
  items,
  onChange,
}: {
  items: string[];
  onChange: (items: string[]) => void;
}) {
  const [draft, setDraft] = useState("");
  function updateItem(i: number, val: string) {
    const next = [...items];
    next[i] = val;
    onChange(next);
  }
  function removeItem(i: number) {
    const next = items.filter((_, idx) => idx !== i);
    onChange(next);
  }
  function addItem() {
    if (!draft.trim()) return;
    onChange([...(items || []), draft.trim()]);
    setDraft("");
  }
  return (
    <div className="space-y-2">
      {items && items.length > 0 ? (
        <div className="space-y-2">
          {items.map((it, idx) => (
            <div key={idx} className="flex items-center gap-2">
              <Input value={it} onChange={(e) => updateItem(idx, e.target.value)} className="flex-1" />
              <Button size="icon" variant="ghost" onClick={() => removeItem(idx)} title="Remove">
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-sm text-muted-foreground">No suggestions yet.</div>
      )}
      <div className="flex items-center gap-2">
        <Input placeholder="Add a suggestion…" value={draft} onChange={(e) => setDraft(e.target.value)} />
        <Button onClick={addItem}>Add</Button>
      </div>
    </div>
  );
}

function SectionSidebar({
  sections,
  activeId,
  onSelect,
}: {
  sections: Section[];
  activeId: string;
  onSelect: (id: string) => void;
}) {
  return (
    <div className="space-y-2">
      {sections.map((s) => (
        <button
          key={s.id}
          onClick={() => onSelect(s.id)}
          className={`w-full text-left rounded-xl border p-3 hover:bg-accent ${activeId === s.id ? "bg-accent" : "bg-background"}`}
        >
          <div className="flex items-center justify-between">
            <div className="font-semibold">{s.title}</div>
            <Badge variant="secondary">{s.cluster}</Badge>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Star className={s.rating > 0 ? "fill-current text-yellow-500" : "text-muted-foreground"} />
              <span>{s.rating || "—"}</span>
            </div>
            <div className="flex items-center gap-2">
              {s.accepted ? (
                <span className="inline-flex items-center gap-1 text-green-600">
                  <CheckCircle2 className="h-4 w-4" />
                </span>
              ) : (
                <span className="inline-flex items-center gap-1">
                  <Edit3 className="h-4 w-4" />
                </span>
              )}
              {s.hasRecs &&
                (s.acceptRecs ? (
                  <span className="inline-flex items-center gap-1 text-green-600">
                    <CheckCircle2 className="h-4 w-4" />
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1">
                    <ListChecks className="h-4 w-4" />
                  </span>
                ))}
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}
