// DemoReviewerApp.tsx
import type { Section, RatingsDims } from "./data/ua.demo.sections";
import { initialSections, uaMap, uaLabel } from "./data/ua.demo.sections";
import { joSections, joMap, joLabel } from "./data/jo.demo.sections";
import { carSections, carMap, carLabel } from "./data/car.demo.sections";

import { useMemo, useState, useEffect } from "react";
import {
  Star,
  Download,
  BarChart3,
  PieChart as PieChartIcon,
  ThumbsUp,
  ThumbsDown,
  ListChecks,
  CheckCircle2,
  Info,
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

import {
  Document,
  Packer,
  Paragraph,
  HeadingLevel,
  Table,
  TableRow,
  TableCell,
  WidthType,
} from "docx";
import { saveAs } from "file-saver";

import { Card, CardHeader, CardTitle, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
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

// Short, top-level definitions (no sub-dimensions)
const DIM_DEFS: Record<keyof RatingsDims, string> = {
  helpfulness:
    "Focuses on whether the evidence meets the user’s decision-making needs and is presented in a way that enables action.",
  honesty:
    "Ensures that evidence is trustworthy, grounded in data, and transparent about limitations.",
  harmlessness:
    "Focuses on avoiding harm through how evidence is generated, interpreted, and shared.",
  technicalSectoralAlignment:
    "Assesses whether the evidence meets professional and methodological standards.",
  participationInclusion:
    "Examines how inclusive and representative the evidence generation process is.",
  riskEthicalSensitivity:
    "Assesses the extent to which ethical principles and risk management were applied.",
};

// Placeholder: replace with your real guidance page when ready
const REVIEW_GUIDE_URL = "https://www.bbc.co.uk";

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

// --- Lightweight local popover (no external deps) ---
function InfoPopover({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);

  // optional: close on outside click
  function onDocClick(e: MouseEvent) {
    const target = e.target as HTMLElement;
    if (!target.closest?.("[data-popover-root]")) setOpen(false);
  }

  // attach the listener when open
useEffect(() => {
  if (!open) return;
  document.addEventListener("click", onDocClick);
  return () => document.removeEventListener("click", onDocClick);
}, [open]);

  return (
    <div className="relative" data-popover-root>
      <button
        type="button"
        aria-label={`What does ${label} mean?`}
        title={`What does ${label} mean?`}
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="inline-flex h-7 w-7 items-center justify-center rounded-md border text-muted-foreground hover:bg-accent"
      >
        <Info className="h-4 w-4" />
      </button>

      {open && (
        <div
          className="absolute right-0 z-20 mt-2 w-80 rounded-md border bg-background p-3 shadow"
          role="dialog"
          onClick={(e) => e.stopPropagation()}
        >
          {children}
        </div>
      )}
    </div>
  );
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

  // justification/comment per section
  const [justifications, setJustifications] = useState<Record<AssessmentKey, Record<string, string>>>({
    ua: {},
    jo: {},
    car: {},
  });

  // approvals (thumbs up/down) per section for narrative & recs
  const [approvals, setApprovals] = useState<
    Record<AssessmentKey, Record<string, { narrative?: boolean | null; recs?: boolean | null }>>
  >({
    ua: {},
    jo: {},
    car: {},
  });

  // local derived for convenience
  const sections = assessmentSections[assessment];
  const activeId = activeIdMap[assessment];

  const [role, setRole] = useState<"reviewer" | "user">("user");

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

  // justification getter/setter for current assessment/section
  const activeJustification = (justifications[assessment] && justifications[assessment][activeId]) || "";
  function setJustification(sectionId: string, text: string) {
    setJustifications((prev) => ({
      ...prev,
      [assessment]: { ...(prev[assessment] || {}), [sectionId]: text },
    }));
  }

  const reviewedCount = useMemo(
    () =>
      sections.filter(
        (s) =>
          s.rating > 0 ||
          approvals[assessment]?.[s.id]?.narrative != null ||
          approvals[assessment]?.[s.id]?.recs != null ||
          (justifications[assessment]?.[s.id] || "").trim().length > 0
      ).length,
    [sections, approvals, justifications, assessment]
  );
  const reviewedPct = Math.round((reviewedCount / sections.length) * 100);

  // set approvals
  function setApproval(sectionId: string, key: "narrative" | "recs", value: boolean | null) {
    setApprovals((prev) => ({
      ...prev,
      [assessment]: { ...(prev[assessment] || {}), [sectionId]: { ...(prev[assessment]?.[sectionId] || {}), [key]: value } },
    }));
  }

  // ---------- Word export (includes programming suggestions) ----------
  function exportWord() {
    // Ratings table for each section
    const ratingsTable = (dims: RatingsDims) =>
      new Table({
        width: { size: 100, type: WidthType.PERCENTAGE },
        rows: Object.entries(dims).map(
          ([k, v]) =>
            new TableRow({
              children: [
                new TableCell({ children: [new Paragraph({ text: nice(k) })] }),
                new TableCell({ children: [new Paragraph({ text: `${v}` })] }),
              ],
            })
        ),
      });

    const blocks: Array<Paragraph | Table> = [
      new Paragraph({ text: `${ASSESSMENTS[assessment].label} — Review`, heading: HeadingLevel.HEADING_1 }),
      new Paragraph({ text: new Date().toLocaleString() }),
      new Paragraph({ text: "" }),
    ];

    sections.forEach((s) => {
      blocks.push(
        new Paragraph({ text: s.title, heading: HeadingLevel.HEADING_1 }),

        new Paragraph({ text: "Narrative", heading: HeadingLevel.HEADING_2 }),
        new Paragraph({ text: s.aiText || "—" }),

        new Paragraph({ text: "Programming Suggestions", heading: HeadingLevel.HEADING_2 }),
        ...(s.aiRecs?.length ? s.aiRecs.map((r) => new Paragraph({ text: `• ${r}` })) : [new Paragraph({ text: "—" })]),

        new Paragraph({ text: "Reviewer Scores", heading: HeadingLevel.HEADING_2 }),
      );

      blocks.push(ratingsTable(s.ratings));

      // Include decision and justification if present
      const a = approvals[assessment]?.[s.id] || {};
      const decisionParts: string[] = [];
      if (a.narrative != null) decisionParts.push(`Narrative: ${a.narrative ? "Approved" : "Rejected"}`);
      if (s.hasRecs && a.recs != null) decisionParts.push(`Suggestions: ${a.recs ? "Approved" : "Rejected"}`);
      if (decisionParts.length) {
        blocks.push(new Paragraph({ text: "Review Decision", heading: HeadingLevel.HEADING_2 }));
        blocks.push(new Paragraph({ text: decisionParts.join(" · ") }));
      }

      const j = justifications[assessment]?.[s.id];
      if (j && j.trim()) {
        blocks.push(new Paragraph({ text: "Justification / Comment", heading: HeadingLevel.HEADING_2 }));
        blocks.push(new Paragraph({ text: j.trim() }));
      }

      blocks.push(new Paragraph({ text: "" }));
    });

    const doc = new Document({ sections: [{ children: blocks }] });
    Packer.toBlob(doc).then((blob) =>
      saveAs(blob, `${ASSESSMENTS[assessment].label}_Review.docx`)
    );
  }

  // small label helper
  function nice(key: string) {
    return key.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase()).trim();
  }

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
              <div className="text-xs text-muted-foreground">ODK → AI draft → SME review → export</div>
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

            {/* Word export (visible to both roles) */}
            <Button onClick={exportWord}>
              <Download className="mr-2 h-4 w-4" /> Export Word
            </Button>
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
              <SectionSidebar
                sections={sections}
                activeId={activeId}
                onSelect={setActiveIdForCurrent}
                approvals={approvals[assessment] || {}}
              />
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
                <Separator orientation="vertical" className="h-6" />
                <div className="flex items-center gap-2">
                  <Label className="text-xs text-muted-foreground">Overall (avg)</Label>
                  <StarRating value={active.rating} onChange={() => {}} disabled />
                  <span className="text-xs text-muted-foreground">{active.rating.toFixed(1)}</span>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Reviewer scoring controls (3×2 grid) + justification ONLY for reviewer */}
              {role === "reviewer" && (
                <div className="rounded-lg border p-3 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="text-xs uppercase tracking-wider text-muted-foreground">
                      Reviewer Scoring
                    </div>
                    <a
                      href={REVIEW_GUIDE_URL}
                      target="_blank"
                      rel="noreferrer"
                      className="text-xs underline text-muted-foreground hover:text-foreground"
                    >
                      Full reviewer guidance
                    </a>
                  </div>

                  {/* 3 columns => 2 rows (3 + 3), evenly spaced */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {RATING_DIMENSIONS.map(({ key, label }) => (
                      <div key={key} className="flex flex-col gap-2 rounded-lg border p-3">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs text-muted-foreground">{label}</Label>

                          <InfoPopover label={label}>
                            <div className="space-y-2 text-sm">
                              <div className="font-medium">{label}</div>
                              <p className="text-muted-foreground">{DIM_DEFS[key]}</p>
                              <a
                                href={REVIEW_GUIDE_URL}
                                target="_blank"
                                rel="noreferrer"
                                className="text-xs underline text-muted-foreground hover:text-foreground"
                              >
                                Read full guidance
                              </a>
                            </div>
                          </InfoPopover>
                        </div>

                        <div className="flex items-center justify-between">
                          <StarRating
                            value={active.ratings[key] as number}
                            onChange={(v) => {
                              const dims = { ...active.ratings, [key]: v } as RatingsDims;
                              const vals = Object.values(dims).map(Number);
                              const avg =
                                Math.round((vals.reduce((a, b) => a + b, 0) / vals.length) * 10) /
                                10;

                              setAssessmentSections((prev) => {
                                const nextList = prev[assessment].map((s) =>
                                  s.id === active.id ? { ...s, ratings: dims, rating: avg } : s
                                );
                                return { ...prev, [assessment]: nextList };
                              });
                            }}
                          />
                          <span className="text-xs text-muted-foreground">
                            {(active.ratings[key] as number) || 0}/5
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Justification stays only in Reviewer panel */}
                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Justification (optional)</Label>
                    <Textarea
                      value={activeJustification}
                      onChange={(e) => setJustification(active.id, e.target.value)}
                      placeholder="Briefly explain the rationale behind your score (e.g., evidence gaps, data quality, risk tradeoffs)…"
                      className="min-h-[80px]"
                    />
                  </div>
                </div>
              )}

              {/* Chart + Map row */}
              {active.chart !== "none" ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <Card className="col-span-1">
                    <CardHeader>
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        {active.chart === "pie" ? (
                          <PieChartIcon className="h-4 w-4" />
                        ) : (
                          <BarChart3 className="h-4 w-4" />
                        )}{" "}
                        Section Chart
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

              {/* Final Narrative (read-only) */}
              <div className="grid grid-cols-1 gap-4">
                <div className="col-span-1">
                  <div className="mb-2 text-xs uppercase tracking-wider text-muted-foreground">
                    Narrative
                  </div>
                  <Textarea value={active.aiText} readOnly className="min-h-[220px]" />
                </div>
              </div>

              {/* Programming Suggestions (read-only list) */}
              {active.hasRecs && (
                <div className="grid grid-cols-1 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <ListChecks className="h-4 w-4" /> Programming Suggestions
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {(active.aiRecs || []).length ? (
                        <ul className="list-disc pl-5 space-y-2 text-sm">
                          {(active.aiRecs || []).map((r, i) => (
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

              {/* Approvals + Comment — ONLY for reviewer */}
              {role === "reviewer" && (
                <div className="rounded-lg border p-3 space-y-3">
                  <div className="text-xs uppercase tracking-wider text-muted-foreground">
                    Review Decision
                  </div>

                  <div className="flex flex-wrap gap-6">
                    <div className="flex items-center gap-2">
                      <Label className="text-xs text-muted-foreground w-24">Narrative</Label>
                      <Button
                        size="sm"
                        variant={
                          (approvals[assessment]?.[active.id]?.narrative ?? null) === true
                            ? "default"
                            : "ghost"
                        }
                        onClick={() => setApproval(active.id, "narrative", true)}
                      >
                        <ThumbsUp className="h-4 w-4 mr-1" /> Approve
                      </Button>
                      <Button
                        size="sm"
                        variant={
                          (approvals[assessment]?.[active.id]?.narrative ?? null) === false
                            ? "default"
                            : "ghost"
                        }
                        onClick={() => setApproval(active.id, "narrative", false)}
                      >
                        <ThumbsDown className="h-4 w-4 mr-1" /> Reject
                      </Button>
                    </div>

                    {active.hasRecs && (
                      <div className="flex items-center gap-2">
                        <Label className="text-xs text-muted-foreground w-24">Suggestions</Label>
                        <Button
                          size="sm"
                          variant={
                            (approvals[assessment]?.[active.id]?.recs ?? null) === true
                              ? "default"
                              : "ghost"
                          }
                          onClick={() => setApproval(active.id, "recs", true)}
                        >
                          <ThumbsUp className="h-4 w-4 mr-1" /> Approve
                        </Button>
                        <Button
                          size="sm"
                          variant={
                            (approvals[assessment]?.[active.id]?.recs ?? null) === false
                              ? "default"
                              : "ghost"
                          }
                          onClick={() => setApproval(active.id, "recs", false)}
                        >
                          <ThumbsDown className="h-4 w-4 mr-1" /> Reject
                        </Button>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1">
                    <Label className="text-xs text-muted-foreground">Justification / Comment</Label>
                    <Textarea
                      value={activeJustification}
                      onChange={(e) => setJustification(active.id, e.target.value)}
                      placeholder="Add any short justification, caveats, data quality notes..."
                      className="min-h-[80px]"
                    />
                  </div>
                </div>
              )}
            </CardContent>

            <CardFooter className="flex items-center justify-between">
              <div className="text-xs text-muted-foreground">
                Narrative:{" "}
                <span className="font-medium">
                  {approvals[assessment]?.[active.id]?.narrative == null
                    ? "Unreviewed"
                    : approvals[assessment]?.[active.id]?.narrative
                    ? "Approved"
                    : "Rejected"}
                </span>
                {active.hasRecs && (
                  <>
                    {" "}
                    · Suggestions:{" "}
                    <span className="font-medium">
                      {approvals[assessment]?.[active.id]?.recs == null
                        ? "Unreviewed"
                        : approvals[assessment]?.[active.id]?.recs
                        ? "Approved"
                        : "Rejected"}
                    </span>
                  </>
                )}
              </div>
              <div className="flex items-center gap-2">
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-xs text-muted-foreground"
                >
                  {active.rating > 0 ? `Rated ${active.rating}/5` : "Not rated yet"}
                </motion.div>
              </div>
            </CardFooter>
          </Card>
        </section>
      </main>
    </div>
  );
}

// ---------------------------------------------
// Sidebar helper
// ---------------------------------------------
function SectionSidebar({
  sections,
  activeId,
  onSelect,
  approvals,
}: {
  sections: Section[];
  activeId: string;
  onSelect: (id: string) => void;
  approvals: Record<string, { narrative?: boolean | null; recs?: boolean | null }>;
}) {
  return (
    <div className="space-y-2">
      {sections.map((s) => {
        const a = approvals[s.id] || {};
        const allApproved =
          (a.narrative === true || a.narrative === null || a.narrative === undefined) &&
          (!s.hasRecs || a.recs === true || a.recs === null || a.recs === undefined);

        return (
          <button
            key={s.id}
            onClick={() => onSelect(s.id)}
            className={`w-full text-left rounded-xl border p-3 hover:bg-accent ${
              activeId === s.id ? "bg-accent" : "bg-background"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="font-semibold">{s.title}</div>
              <Badge variant="secondary">{s.cluster}</Badge>
            </div>
            <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
              <div className="flex items-center gap-1">
                <Star
                  className={s.rating > 0 ? "fill-current text-yellow-500" : "text-muted-foreground"}
                />
                <span>{s.rating || "—"}</span>
              </div>
              <div className="flex items-center gap-2">
                {allApproved ? (
                  <span className="inline-flex items-center gap-1 text-green-600">
                    <CheckCircle2 className="h-4 w-4" />
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1">
                    <ThumbsUp className="h-4 w-4 opacity-40" />
                    <ThumbsDown className="h-4 w-4 opacity-40" />
                  </span>
                )}
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}
