/**
 * MYP interdisciplinary learning on-screen examination — IBMC mock papers.
 *
 * Two PDFs per set: the paper itself (three tasks, 12 marks each, course
 * credit for the three strands) and a response-points booklet that describes
 * what a good answer does rather than printing a model answer, because the
 * criteria reward explained reasoning, not reproduced facts.
 *
 * The November 2026 session's pre-release material is the international flower
 * trade: Reference 1 is a video script, "The hidden cost of flowers";
 * Reference 2 is interactive material on flower production in Kenya;
 * Reference 3 is an interactive map of the international flower trade;
 * Reference 4 is an article, "Why buying local is perfect for people and the
 * planet"; Reference 5 is an image, "Banana benefits — how global trade
 * sustains communities".
 *
 * The questions here are written for IBMC. They are not IB questions, and no
 * part of them is taken from a past paper. References 2 and 3 are interactive
 * on the IB site and cannot be reprinted; the tasks below therefore lean on
 * what References 1, 4 and 5 say, and say so where they do.
 */
import fs from "node:fs";
import {
  createDoc,
  finish,
  MARGIN,
  CONTENT_W,
  CONTENT_BOTTOM,
  COLOR,
  titleBlock,
  heading,
  para,
  note,
  hr,
  checkGlyphs,
} from "../lib.mjs";

const W = CONTENT_W;

/* ------------------------------------------------------------------ *
 * The session
 * ------------------------------------------------------------------ */

export const IDU_NOV26 = {
  title: "MYP interdisciplinary learning — mock examination",
  session: "November 2026",
  context: "Globalization and sustainability",
  statement: "Our relationship with commodities is shaped by global interactions.",
  groups: "Mathematics and individuals and societies",
  materials:
    "The IB pre-release material for this session: five references on the international flower trade, available on the interdisciplinary pre-release site.",
  quotes: [
    "How easy it is to forget how easy it is to forget!",
    "Zero is a number, but it is not a quantity.",
  ],
};

/* ------------------------------------------------------------------ *
 * Shared page furniture
 * ------------------------------------------------------------------ */

function head(doc, { title, subtitle, kind }) {
  let y = MARGIN.top;
  doc
    .font("bold")
    .fontSize(7.2)
    .fillColor(COLOR.accent)
    .text(`IBMC · MYP INTERDISCIPLINARY LEARNING · ${IDU_NOV26.session.toUpperCase()}`, MARGIN.left, y, {
      characterSpacing: 1.1,
      lineBreak: false,
    });
  doc
    .font("body")
    .fontSize(7.2)
    .fillColor(COLOR.muted)
    .text(kind, MARGIN.left, y, { width: W, align: "right", lineBreak: false });
  y += 14;
  doc.font("bold").fontSize(17).fillColor(COLOR.text).text(title, MARGIN.left, y, { width: W, lineGap: 1 });
  y = doc.y + 3;
  if (subtitle) {
    doc.font("body").fontSize(8.8).fillColor(COLOR.muted).text(subtitle, MARGIN.left, y, { width: W, lineGap: 1.6 });
    y = doc.y;
  }
  y += 4;
  doc.save().moveTo(MARGIN.left, y).lineTo(MARGIN.left + W, y).lineWidth(1).strokeColor(COLOR.accent).stroke().restore();
  return y + 12;
}

/** A small boxed field, the way a paper prints its session details. */
function fieldBox(doc, y, pairs) {
  const padX = 9;
  const padY = 7;
  const h = padY * 2 + pairs.length * 11.2;
  doc.save().lineWidth(0.6).strokeColor(COLOR.headRule).rect(MARGIN.left, y, W, h).stroke().restore();
  let cy = y + padY;
  pairs.forEach(([k, v]) => {
    doc.font("bold").fontSize(7).fillColor(COLOR.muted).text(k.toUpperCase(), MARGIN.left + padX, cy, {
      width: 108,
      characterSpacing: 0.6,
      lineBreak: false,
    });
    doc.font("body").fontSize(8.4).fillColor(COLOR.text).text(v, MARGIN.left + padX + 112, cy - 1, { width: W - 124, lineBreak: false });
    cy += 11.2;
  });
  return y + h;
}

/** "Question 1 — 12 marks" with the task's command words underneath. */
function taskHead(doc, y, n, marks, command) {
  doc.font("bold").fontSize(11.5).fillColor(COLOR.text).text(`Question ${n}`, MARGIN.left, y, { lineBreak: false });
  doc
    .font("bold")
    .fontSize(9)
    .fillColor(COLOR.muted)
    .text(`[${marks} marks]`, MARGIN.left, y + 2, { width: W, align: "right", lineBreak: false });
  y += 15;
  if (command) {
    doc.font("italic").fontSize(8.2).fillColor(COLOR.muted).text(command, MARGIN.left, y, { width: W, lineGap: 1.4 });
    y = doc.y + 2;
  }
  return y + 4;
}

/** Bulleted instructions under a task. */
function bullets(doc, items, y, { size = 8.8, x = MARGIN.left, width = W, gap = 2.6 } = {}) {
  doc.font("body").fontSize(size);
  for (const it of items) {
    doc.font("body").fontSize(size).fillColor(COLOR.text).text("•", x, y, { width: 9, lineBreak: false });
    doc.text(it, x + 9, y, { width: width - 9, lineGap: 1.6 });
    y = doc.y + gap;
  }
  return y;
}

/** A lined answer area, the paper's own writing space. */
function answerArea(doc, y, h, label = "Answer") {
  // the box is placed by hand: lift the bottom margin so PDFKit cannot add a
  // page of its own when the rectangle crosses it
  const saved = doc.page.margins.bottom;
  doc.page.margins.bottom = 0;
  doc.save().lineWidth(0.6).strokeColor("#9aa3ad").rect(MARGIN.left, y, W, h).stroke().restore();
  doc.font("italic").fontSize(6.2).fillColor("#9aa3ad").text(label, MARGIN.left, y + 3, {
    width: W - 6,
    align: "right",
    lineBreak: false,
  });
  doc.page.margins.bottom = saved;
  return y + h;
}

/* ------------------------------------------------------------------ *
 * Set A — the paper
 * ------------------------------------------------------------------ */

/**
 * The three tasks. Each carries the command term the strand rewards, and the
 * wording is ours: the examiner's own questions for this session are not
 * published.
 */
export const TASKS_A = [
  {
    n: 1,
    marks: 12,
    strands: "Strand 1 — Evaluating (criterion A)",
    command: "Compare and contrast",
    stem:
      "Reference 1 (video script, “The hidden cost of flowers”) and Reference 4 (article, “Why buying local is perfect for people and the planet”) both describe the cost of the flower and food trade, but they do it in different ways. Compare and contrast the ways in which mathematical and individuals-and-societies perspectives are used in the two references.",
    instructions: [
      "analyse the use of mathematics and of individuals and societies in each reference",
      "explain the strengths and weaknesses of each perspective",
      "give an evaluative conclusion.",
    ],
    notes: [
      "The command term is compare and contrast: the answer must set the two references against each other throughout, not describe Reference 1 and then Reference 4 as two separate lists.",
      "Examples must point at something in the reference — a figure, a claim, a heading — not at the topic in general.",
      "A perspective is stronger where it counts something or models a cost, and weaker where the quantity it leaves out is the one that matters. The answer should name both the strength and the limit.",
    ],
  },
  {
    n: 2,
    marks: 12,
    strands: "Strand 2 — Synthesizing (criterion B)",
    command: "Justify",
    stem:
      "A school in a cold country buys cut flowers all year. Its student council has been asked whether to keep buying imported flowers, or to switch to flowers grown locally in heated greenhouses. Using References 1, 2 and 4, justify which option you would recommend.",
    instructions: [
      "give evidence for your choice, using mathematical and individuals-and-societies reasoning",
      "give evidence against your choice, using mathematical and individuals-and-societies reasoning",
      "give an evaluative conclusion.",
    ],
    notes: [
      "Mathematical calculations are not required: credit is for understanding the ideas — cost per stem, the value lost each day in transit, the energy of a heated greenhouse, the share of a household budget — not for arithmetic with made-up numbers.",
      "Do not credit facts about flowers that are not in the material. The examiner cannot know them, and neither can the reader.",
      "The strongest answers weigh the local option's emissions against the livelihood it removes, and reach a judgement that names its own uncertainty.",
    ],
  },
  {
    n: 3,
    marks: 12,
    strands: "Strand 3 — Reflecting (criterion C)",
    command: "Discuss",
    stem:
      "Reference 5, “Banana benefits — how global trade sustains communities”, puts one kind of trade in a better light than Reference 1 puts the flower trade. Using your new interdisciplinary understanding, discuss how two challenges that the flower trade creates for people in a producing country could be met, and what your own view of buying imported flowers is now.",
    instructions: [
      "explain two challenges and related solutions, using evidence from the material",
      "reflect on how your own interdisciplinary learning has developed through this material",
      "discuss how your new understanding might shape what you do or ask next.",
    ],
    notes: [
      "Reference to a challenge is not evidence on its own; the evidence must come from the material — a figure, a condition described, a claim in a reference.",
      "Reflection that recounts the task earns little. Reflection that shows a change of understanding, and says what caused it, is the strand.",
    ],
  },
];

/** Set B: the same material, three different jobs. */
export const TASKS_B = [
  {
    n: 1,
    marks: 12,
    strands: "Strand 1 — Evaluating (criterion A)",
    command: "Compare and contrast",
    stem:
      "Reference 1 (video script, “The hidden cost of flowers”) and Reference 5 (image, “Banana benefits — how global trade sustains communities”) both look at the trade in a crop grown far from the people who buy it. Compare and contrast the ways in which mathematics and individuals and societies are used to make the case in each.",
    instructions: [
      "analyse the use of mathematics and of individuals and societies in each reference",
      "explain the strengths and weaknesses of each perspective",
      "give an evaluative conclusion.",
    ],
    notes: [
      "The comparison is between the references, not between flowers and bananas as such.",
      "A reference that argues through a quantity and a reference that argues through a claim are doing different disciplinary work; the answer should say so and weigh it.",
    ],
  },
  {
    n: 2,
    marks: 12,
    strands: "Strand 2 — Synthesizing (criterion B)",
    command: "Justify",
    stem:
      "A supermarket buyer is drafting a label for an imported bouquet: one line of information to help a customer decide whether to buy it. Using References 1, 2 and 4, justify which single quantity or fact you would print, and why that one over the others.",
    instructions: [
      "give evidence for your choice, using mathematical and individuals-and-societies reasoning",
      "give evidence against your choice, using mathematical and individuals-and-societies reasoning",
      "give an evaluative conclusion.",
    ],
    notes: [
      "Choosing the quantity is the synthesis: it has to be a quantity a customer could use, and its evidence has to come from the material.",
      "Mathematical calculations are not required; the reasoning about what the number would mean is what earns the strand.",
    ],
  },
  {
    n: 3,
    marks: 12,
    strands: "Strand 3 — Reflecting (criterion C)",
    command: "Discuss",
    stem:
      "Using your new interdisciplinary understanding, discuss the challenges a small flower farm in a producing country would meet in selling direct to overseas buyers, and what solutions you would propose. In your answer you must include evidence from the material, and reflect on how your view of the trade has changed.",
    instructions: [
      "explain two challenges and related solutions, using evidence from the material",
      "reflect on how your own interdisciplinary learning has developed through this material",
      "discuss how your new understanding might shape what you do or ask next.",
    ],
    notes: [
      "Selling direct is a change of route, not a change of crop: the answer should follow what the material says a route costs — time, value, cold storage, distance.",
      "Evidence must come from the material rather than from familiarity with trade.",
    ],
  },
];

export function buildIduPaper({ set, tasks, outPath }) {
  const doc = createDoc({
    title: `MYP Interdisciplinary Learning — Mock Examination, Set ${set} (November 2026)`,
    subject: "IBMC mock paper: globalization and sustainability; mathematics and individuals and societies",
    keywords: "MYP, interdisciplinary learning, IDU, mock examination, eAssessment, ibmc.pk",
    quotes: IDU_NOV26.quotes,
    outputPath: outPath,
  });
  doc.pipe(fs.createWriteStream(outPath));

  let y = head(doc, {
    title: `Interdisciplinary learning — mock examination, Set ${set}`,
    subtitle: "Written for ibmc.pk in the shape of the MYP on-screen examination. Not an IB paper.",
    kind: "Paper",
  });

  y = fieldBox(doc, y, [
    ["Session", IDU_NOV26.session],
    ["Global context", IDU_NOV26.context],
    ["Statement of inquiry", IDU_NOV26.statement],
    ["Subject groups", IDU_NOV26.groups],
    ["Time", "2 hours"],
    ["Marks", "36 — three tasks, 12 marks each"],
  ]);
  y += 12;

  y = note(
    doc,
    "About this paper",
    "The tasks below are written for IBMC and are not IB questions; no part of them is taken from a past paper. They are set in the shape of the examination — three tasks, each carrying three strands of 4 marks — and they use the November 2026 pre-release material, which candidates may have in front of them. References 2 and 3 are interactive on the IB site and are not reprinted here.",
    y,
    { size: 8 }
  );

  y = heading(doc, "The tasks", y);

  tasks.forEach(task => {
    y = taskHead(doc, y, task.n, task.marks, `${task.command} · ${task.strands}`);
    doc.font("body").fontSize(9.2).fillColor(COLOR.text).text(task.stem, MARGIN.left, y, { width: W, lineGap: 1.7 });
    y = doc.y + 5;
    y = bullets(doc, task.instructions, y);
    y += 4;
    // room to plan: a modest box, the candidate answers on screen
    y = answerArea(doc, y, task.n === 1 ? 150 : 168, "Plan your answer");
    y += 14;
    if (task.n === 2 && y > CONTENT_BOTTOM - 130) {
      doc.addPage();
      y = MARGIN.top;
    }
  });

  y = para(
    doc,
    "Marks are awarded with a best-fit approach, each strand separately and then the task as a whole. The response-points booklet that follows the paper describes what a good answer does, not what words it uses.",
    y,
    { size: 8, color: COLOR.muted }
  );

  return finish(doc, outPath);
}

/* ------------------------------------------------------------------ *
 * Set A — response points
 * ------------------------------------------------------------------ */

/**
 * What a strong answer does, strand by strand. These are points to look for,
 * not a model answer, and deliberately not a mark scheme: the IB's scheme for
 * this session is confidential and this booklet does not reproduce one.
 */
export const POINTS_A = [
  {
    n: 1,
    command: "Compare and contrast",
    strand: "Strand 1 — Evaluating",
    marks: 12,
    bands: "1–3 states · 4–6 outlines · 7–9 describes · 10–12 explains",
    points: [
      "Sets the references against each other, point by point — Reference 1 quantifies the cost (value lost per day, water used, hours worked) while Reference 4 argues from principle and lists six benefits without numbers.",
      "Names what each reference counts and what it leaves out: Reference 1 counts tonnes, litres and hours; Reference 4 counts benefits but not the workers, distance or water behind the local alternative.",
      "Explains a strength of the mathematical perspective: it turns a moral claim into a comparable quantity — 15 % of value lost for each day after picking — so a policy can be weighed.",
      "Explains a limitation of the same perspective: a quantity only counts what it was designed to count, so the cost that is not priced (pollinator loss, a lake drawn down) does not appear in the total.",
      "Explains a strength of the individuals-and-societies perspective: it identifies who bears the cost and who gains the income, and asks about power between producer and market.",
      "Explains a limitation of it: a claim about benefit to a community is not a measurement, and a list of benefits can leave out who benefits most.",
      "Attempts an evaluative conclusion — which perspective is more persuasive for the decision, and why, or what a fair account would need to combine.",
      "Uses specific detail from the references as evidence, and cites which one it is using.",
    ],
    avoid: [
      "Two separate summaries of the references with no comparison — the highest band then falls to 1–3.",
      "Writing about the flower trade itself rather than about how the references use the disciplines.",
      "Asserting a strength or weakness without pointing at a feature of the reference.",
    ],
  },
  {
    n: 2,
    command: "Justify",
    strand: "Strand 2 — Synthesizing",
    marks: 12,
    bands: "1–3 states · 4–6 outlines · 7–9 describes · 10–12 explains",
    points: [
      "Takes a position and defends it, then genuinely addresses the case against it — both halves are needed for the top bands.",
      "Uses mathematics as reasoning rather than arithmetic: the 15 % daily loss of value makes speed to market the decisive quantity; distance and refrigeration add a cost that is not on the price tag; a heated greenhouse moves the energy cost to the northern market.",
      "Uses individuals and societies as reasoning: the income from flower production is described as reliable, so a switch away withdraws it; the workers' hours and chemical exposure are costs that a consumer's preference does not pay.",
      "Brings the two together in one argument: the cheaper option for the buyer and the better option for the grower are not the same option, and a fair comparison has to put both on the same page.",
      "Addresses the counter-argument with evidence (the cold country's greenhouses also consume energy; the local alternative also has a supply chain), not by dismissing it.",
      "Reaches a judgement that is qualified — a recommendation with the condition under which it changes, or a second-best option stated as such.",
      "Cites the reference it relies on for each claim, and does not supply facts from outside the material.",
      "Distinguishes a fact in the reference from an inference the candidate has made.",
    ],
    avoid: [
      "A list of facts copied from the references with no choice made.",
      "Inventing figures (cost per stem, savings from local flowers) not in the material — they earn nothing and weaken the rest.",
      "A counter-argument presented only to be dismissed without being answered.",
    ],
  },
  {
    n: 3,
    command: "Discuss",
    strand: "Strand 3 — Reflecting",
    marks: 12,
    bands: "1–3 states · 4–6 outlines · 7–9 describes · 10–12 discusses",
    points: [
      "Explains two challenges the trade creates for a producing country — the draw-down of lakes that cuts water for households and crops; days of 16 hours at low pay; exposure to toxics; profit leaving the country — and stays with the two it chooses.",
      "Offers related solutions that follow from the challenge: water recycling or fees, a living wage or transparent pricing, safety equipment and monitoring, retaining value through processing or branding.",
      "Tests its own solutions: what would they cost, who would pay, and could the market enforce them.",
      "Compares Reference 5's account of trade as sustaining a community with Reference 1's account of trade as imposing a cost — why the same relationship looks different from each side.",
      `Reflects on a change in its own understanding — for example from “buy imported to help growers” to “whether it helps depends on who captures the price” — and identifies the evidence that caused the change.`,
      "Names the future action it enables: a question it would now ask a florist, a supplier, or a student council; or a decision it would make differently.",
      "Recognises the limit of its own conclusion: what the material does not tell it, and what it would need to find out.",
      "Uses evidence from the material for the challenges, rather than referring to the challenge as if the reference made the point.",
    ],
    avoid: [
      `A generic reflection (“I learned that flowers harm the environment”) with no change in view and no cause for it.`,
      "Solutions that ignore the causes given in the material, or that assume money and enforcement the material gives no reason to expect.",
      "Repeating the Reference 5 claim as evidence that the flower trade is good for communities.",
    ],
  },
];

/** What Set B's three tasks look for. */
export const POINTS_B = [
  {
    n: 1,
    command: "Compare and contrast",
    strand: "Strand 1 — Evaluating",
    marks: 12,
    bands: "1–3 states · 4–6 outlines · 7–9 describes · 10–12 explains",
    points: [
      "Compares the two references as arguments, not as two descriptions of trade: Reference 1 builds its case from quantities (value lost per day, water, hours, chemicals), Reference 5 builds its case from what the trade provides the community.",
      "Explains what each perspective is good at: an accounting of costs makes a trade visible and comparable; an account of benefits shows what the trade holds up.",
      "Explains the limitation of each: a cost account can omit a benefit that is not priced (steady income, employment), and a benefit account can omit a cost it did not count (water, toxics, hours).",
      "Notes the asymmetry of form: a video script narrates a case, an image asserts one — that shapes what each can be checked against.",
      "Brings in the individual-and-societies perspective: who is taken to benefit, and by what mechanism (income, employment) rather than by assertion.",
      "Reaches an evaluative conclusion about which perspective is more persuasive for a shopper, and why.",
      "Uses detail from each reference as evidence and names the reference.",
    ],
    avoid: [
      "Comparing flowers with bananas rather than the references with each other.",
      "Two separate summaries with no comparison — the band then caps at 1–3.",
      "Treating a claim in a reference as a measured fact.",
    ],
  },
  {
    n: 2,
    command: "Justify",
    strand: "Strand 2 — Synthesizing",
    marks: 12,
    bands: "1–3 states · 4–6 outlines · 7–9 describes · 10–12 explains",
    points: [
      "Chooses one quantity or fact, states it plainly, and defends the choice against the alternatives the material offers.",
      "The reasoning shows the quantity is usable by the customer: the 15 % daily loss of value after picking says why the bouquet is priced and rushed; the water or chemical cost says what is not in the price; the employment says who is paid by the purchase.",
      "Addresses the case against its own choice: a number can mislead when it is taken out of context (a figure on one stem says nothing about the household it feeds), or a fact can be accurate and still not change what a buyer does.",
      "Explains why the other candidates lose — not merely that they are less interesting.",
      "Reaches a judgement that is qualified: the claim it would add, or the condition under which a different label would be better.",
      "Keeps the mathematics and individuals-and-societies reasoning in the same paragraph rather than in separate sections.",
      "Does not supply figures not in the material.",
    ],
    avoid: [
      "A label with no justification, or several labels given without a choice.",
      "Arithmetic on quantities (cost per stem, percentage saving) presented as if it earned marks for calculation.",
      "A counter-argument named but not answered.",
    ],
  },
  {
    n: 3,
    command: "Discuss",
    strand: "Strand 3 — Reflecting",
    marks: 12,
    bands: "1–3 states · 4–6 outlines · 7–9 describes · 10–12 discusses",
    points: [
      "Explains two challenges a small farm would meet selling direct — the value lost in the three-to-five-day window; cold storage and freight; the buyer's need for a whole-year supply; certification or compliance the farm cannot afford.",
      "Proposes solutions that follow the challenge: selling to buyers prepared to pay for speed to market; combining with other farms to fill a consignment; a direct or local outlet that removes the freight but shrinks the market; a public or cooperative cold store.",
      "Tests the solutions: who would pay (the farm, the buyer, a public body) and whether the material gives reason to think it is possible.",
      "Reflects on a change in view: from seeing the trade as simply harmful to seeing the difficulty as one of route and bargaining position; and names the evidence that caused it.",
      "Names the action the understanding enables: a question for a supplier or florist, or a criterion for a purchase.",
      "Acknowledges what the material does not settle.",
      "Anchors the challenges in evidence from the material rather than in general knowledge.",
    ],
    avoid: [
      "Solutions that are not connected to the challenge they answer.",
      "A reflection that says the candidate has learned something without saying what changed or why.",
      "Treating the indirect route as the only route and the farm as powerless without testing the claim.",
    ],
  },
];

export function buildIduPoints(outPath) {
  const doc = createDoc({
    title: "MYP Interdisciplinary Learning — Mock Examination, Response Points (November 2026)",
    subject: "What a strong answer does, strand by strand: November 2026 session",
    keywords: "MYP, interdisciplinary learning, IDU, response points, eAssessment, ibmc.pk",
    quotes: IDU_NOV26.quotes,
    outputPath: outPath,
  });
  doc.pipe(fs.createWriteStream(outPath));

  let y = head(doc, {
    title: "Sets A and B — response points",
    subtitle: "What a strong answer does, strand by strand. Not a model answer, and not the IB mark scheme.",
    kind: "Response points",
  });

  y = note(
    doc,
    "How to use this booklet",
    "The points below describe the reasoning a good response contains; they are not sentences to memorise. Each task is worth 12 marks, 4 for each of its three strands, and the examiner takes a best fit across the strands for the task. The descriptors move from stating, to outlining, to describing, to explaining or discussing with evidence.",
    y,
    { size: 8 }
  );

  y = heading(doc, "The strands, in the IB's words", y);

  const strandRows = [
    ["Criterion A — Evaluating", "analyse disciplinary knowledge; evaluate the strengths and limitations of interdisciplinary perspectives"],
    ["Criterion B — Synthesizing", "create a product that communicates a purposeful interdisciplinary understanding; justify how it does so"],
    ["Criterion C — Reflecting", "discuss the development of your own interdisciplinary learning; discuss how your new understanding enables action"],
  ];
  y = strandTable(doc, y, strandRows);
  y += 10;

  y = setDivider(doc, y, "Set A", "Compare the perspectives in the material, then take a position, then reflect.");
  for (const task of POINTS_A) {
    y = sectionForTask(doc, y, task, "A");
    y += 4;
  }

  doc.addPage();
  y = setDivider(doc, MARGIN.top, "Set B", "A second paper on the same material, for a different preparation.");
  for (const task of POINTS_B) {
    y = sectionForTask(doc, y, task, "B");
    y += 4;
  }

  return finish(doc, outPath);
}

function strandTable(doc, y, rows) {
  const colA = 150;
  const pad = 6;
  rows.forEach(([k, v]) => {
    doc.font("bold").fontSize(8).fillColor(COLOR.text);
    const kh = doc.heightOfString(k, { width: colA - pad, lineGap: 1.4 });
    doc.font("body").fontSize(8).fillColor(COLOR.text);
    const vh = doc.heightOfString(v, { width: W - colA - pad, lineGap: 1.5 });
    const h = Math.max(kh, vh) + 9;
    doc.save().lineWidth(0.4).strokeColor(COLOR.rule).moveTo(MARGIN.left, y).lineTo(MARGIN.left + W, y).stroke().restore();
    doc.font("bold").fontSize(8).fillColor(COLOR.text).text(k, MARGIN.left + 4, y + 4, { width: colA - pad, lineGap: 1.4 });
    doc.font("body").fontSize(8).fillColor(COLOR.text).text(v, MARGIN.left + colA, y + 4, { width: W - colA - pad, lineGap: 1.5 });
    y += h;
  });
  doc.save().lineWidth(0.4).strokeColor(COLOR.rule).moveTo(MARGIN.left, y).lineTo(MARGIN.left + W, y).stroke().restore();
  return y;
}

/** The rule that opens a set's pages. */
function setDivider(doc, y, set, lead) {
  doc.save().lineWidth(1).strokeColor(COLOR.accent).moveTo(MARGIN.left, y).lineTo(MARGIN.left + W, y).stroke().restore();
  y += 10;
  doc.font("bold").fontSize(13).fillColor(COLOR.text).text(`${set} — response points`, MARGIN.left, y, { lineBreak: false });
  y += 18;
  doc.font("italic").fontSize(8.4).fillColor(COLOR.muted).text(lead, MARGIN.left, y, { width: W, lineGap: 1.4 });
  return doc.y + 12;
}

function sectionForTask(doc, y, task, set = "A") {
  // keep the head, the band line and at least a few points together
  if (y > CONTENT_BOTTOM - 120) {
    doc.addPage();
    y = MARGIN.top;
  }
  doc.save().lineWidth(0.9).strokeColor(COLOR.headRule).moveTo(MARGIN.left, y).lineTo(MARGIN.left + W, y).stroke().restore();
  y += 7;
  doc.font("bold").fontSize(11).fillColor(COLOR.text).text(`${set}${task.n} · ${task.command}`, MARGIN.left, y, { lineBreak: false });
  doc
    .font("bold")
    .fontSize(8.4)
    .fillColor(COLOR.muted)
    .text(`${task.marks} marks`, MARGIN.left, y + 1.5, { width: W, align: "right", lineBreak: false });
  y += 14;
  doc.font("italic").fontSize(7.8).fillColor(COLOR.muted).text(`${task.strand} · ${task.bands}`, MARGIN.left, y, { width: W, lineGap: 1.4 });
  y = doc.y + 7;

  doc.font("bold").fontSize(7.4).fillColor(COLOR.accent).text("A STRONG ANSWER", MARGIN.left, y, { characterSpacing: 0.8, lineBreak: false });
  y += 12;
  y = bullets(doc, task.points, y, { size: 8.4, gap: 2.4 });
  y += 4;

  doc.font("bold").fontSize(7.4).fillColor(COLOR.muted).text("WHAT COSTS MARKS", MARGIN.left, y, { characterSpacing: 0.8, lineBreak: false });
  y += 12;
  doc.font("body").fontSize(8.1).fillColor(COLOR.muted);
  for (const a of task.avoid) {
    doc.font("body").fontSize(8.1).fillColor(COLOR.muted).text("–", MARGIN.left, y, { width: 9, lineBreak: false });
    doc.text(a, MARGIN.left + 9, y, { width: W - 9, lineGap: 1.5 });
    y = doc.y + 2.4;
  }
  return y + 10;
}
