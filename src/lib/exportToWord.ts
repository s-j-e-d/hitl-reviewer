// src/lib/exportToWord.ts
import {
  Document,
  Packer,
  Paragraph,
  TextRun,
  Table,
  TableRow,
  TableCell,
  WidthType,
  AlignmentType,
  ImageRun,
  BorderStyle,
} from "docx";
import { saveAs } from "file-saver";

// Types from your app
import type { Section, RatingsDims } from "@/lib/types";

// ---------- helpers ----------
const H1 = (text: string) => new Paragraph({ text, heading: "Heading1" });
const H2 = (text: string) => new Paragraph({ text, heading: "Heading2" });

const P = (text: string) =>
  new Paragraph({
    children: [new TextRun({ text })],
    spacing: { after: 120 },
  });

const LabelVal = (label: string, value: string | number) =>
  new Paragraph({
    children: [
      new TextRun({ text: `${label}: `, bold: true }),
      new TextRun(String(value)),
    ],
    spacing: { after: 80 },
  });

function scoresTable(dim: RatingsDims) {
  const rows = Object.entries(dim).map(([k, v]) => {
    const label = nice(k);
    return new TableRow({
      children: [
        new TableCell({ children: [P(label)] }),
        new TableCell({
          children: [P(String(v))],
          width: { size: 1500, type: WidthType.DXA },
        }),
      ],
    });
  });

  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: {
      top: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" },
      bottom: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" },
      left: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" },
      right: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" },
      insideHorizontal: { style: BorderStyle.SINGLE, size: 1, color: "EEEEEE" },
      insideVertical: { style: BorderStyle.SINGLE, size: 1, color: "EEEEEE" },
    },
    rows: [
      new TableRow({
        tableHeader: true,
        children: [
          new TableCell({
            children: [P("Dimension")],
            shading: { type: "clear", fill: "DDEEFF" },
          }),
          new TableCell({
            children: [P("Score (0–5)")],
            width: { size: 1500, type: WidthType.DXA },
            shading: { type: "clear", fill: "DDEEFF" },
          }),
        ],
      }),
      ...rows,
    ],
  });
}

function nice(key: string) {
  // convert camelCase to Title Case
  return key
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (c) => c.toUpperCase())
    .trim();
}

function imgOrNote(dataUrl?: string, caption?: string) {
  if (!dataUrl) return [P("— (not provided) —")];

  // Strip header and decode base64
  const base64 = dataUrl.split(",")[1];
  const buf = Uint8Array.from(atob(base64), (c) => c.charCodeAt(0));

  const img = new ImageRun({
    data: buf,
    type: "png", // ensures correct union branch
    transformation: { width: 640, height: 360 },
  });

  const parts: Array<Paragraph> = [
    new Paragraph({ children: [img], alignment: AlignmentType.CENTER }),
  ];
  if (caption) parts.push(P(caption));
  return parts;
}

// ---------- main export ----------
export type ExportImages = {
  charts?: Record<string, string | undefined>; // dataURL per section.id
  maps?: Record<string, string | undefined>;   // dataURL per section.id
};

export type ReviewerNotes = {
  comments?: Record<string, string | undefined>;
};

export async function exportReviewToWord(
  countryLabel: string,
  sections: Section[],
  images?: ExportImages,
  notes?: ReviewerNotes
) {
  const children: Array<Paragraph | Table> = [];

  // Cover (use Heading1 to avoid "Title" typing issues)
  children.push(
    H1("Human-in-the-Loop Review Export"),
    P(countryLabel),
    P(new Date().toLocaleString())
  );

  // Sections
  for (const s of sections) {
    children.push(H1(s.title));
    children.push(LabelVal("Cluster", s.cluster));
    children.push(P(" ")); // spacer

    // 1) Chart
    children.push(H2("Chart"));
    children.push(...imgOrNote(images?.charts?.[s.id], s.chartTitle || undefined));

    // 2) Map
    children.push(H2("Map"));
    children.push(...imgOrNote(images?.maps?.[s.id], "Map"));

    // 3) Narrative
    children.push(H2("Narrative"));
    children.push(P(s.accepted && s.humanText?.trim() ? s.humanText : s.aiText || "—"));

    // 4) Reviewer Scores
    children.push(H2("Reviewer Scores"));
    children.push(scoresTable(s.ratings));

    // 5) Reviewer Comments (optional)
    const c = notes?.comments?.[s.id];
    if (c && c.trim()) {
      children.push(H2("Reviewer Comments"));
      children.push(P(c));
    }

    // 6) Context rows (optional but useful)
    if (s.contextRows?.length) {
      children.push(H2("Context Rows"));
      for (const row of s.contextRows) {
        children.push(LabelVal(`${row.label} (${row.site ?? row.survey})`, row.value));
      }
    }

    // Page break between sections
    children.push(new Paragraph({}));
  }

  const doc = new Document({
    creator: "HITL Reviewer",
    title: `${countryLabel} — Reviewer Export`,
    description: "Charts, maps, narratives, and reviewer scores",
    styles: {
      paragraphStyles: [
        {
          id: "Normal",
          name: "Normal",
          basedOn: "Normal",
          run: { size: 22 },
          paragraph: { spacing: { after: 120 } },
        },
      ],
    },
    sections: [{ children }],
  });

  const blob = await Packer.toBlob(doc);
  saveAs(blob, `${countryLabel.replace(/[^\w]+/g, "_")}_review_export.docx`);
}

// Optional alias if your UI imports this name
export const exportAssessmentToWord = async (args: {
  assessmentLabel: string;
  sections: Section[];
  images?: ExportImages;
  notesBySectionId?: Record<string, string>;
}) => {
  await exportReviewToWord(
    args.assessmentLabel,
    args.sections,
    args.images,
    args.notesBySectionId ? { comments: args.notesBySectionId } : undefined
  );
};
