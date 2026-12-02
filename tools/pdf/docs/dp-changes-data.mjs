/**
 * Content changes for the DP mathematics courses that begin in August 2027.
 *
 * Every row is transcribed from the change tables in "DP mathematics: third
 * curriculum review report" (IB, July 2026), pp. 11-16. A row marked "SL only"
 * or "HL only" in the report applies to that level only; "SL and HL" applies to
 * both. This file is the single source of truth for the four content-change PDFs.
 */

const AA = {
  removed: [
    // Number and algebra (p. 11)
    { topic: "Number and algebra", level: "SL only", detail: "Sigma notation." },
    { topic: "Number and algebra", level: "SL and HL", detail: "Financial applications." },
    { topic: "Number and algebra", level: "HL only", detail: "Proof by counterexample." },
    // Geometry (p. 12)
    { topic: "Geometry", level: "SL and HL", detail: "Three-figure bearings from prior knowledge." },
    // Probability and statistics (p. 12)
    {
      topic: "Probability and statistics",
      level: "SL and HL",
      detail: "Concepts of population and sampling, reliability of data sources, sampling techniques and their effectiveness.",
    },
    { topic: "Probability and statistics", level: "SL and HL", detail: "Bivariate data." },
    { topic: "Probability and statistics", level: "SL only", detail: "Variance." },
    {
      topic: "Probability and statistics",
      level: "HL only",
      detail: "Formula and reference to Bayes' theorem with three events.",
    },
    // Calculus (p. 13)
    { topic: "Calculus", level: "HL only", detail: "Euler's method." },
  ],
  changed: [
    { topic: "Number and algebra", level: "SL and HL", detail: "A \u201Cseries\u201D is now referred to as a \u201Csum of a sequence\u201D." },
    { topic: "Functions", level: "SL and HL", detail: "A \u201Cstretch\u201D is now referred to as a \u201Cdilation\u201D." },
    {
      topic: "Functions",
      level: "HL only",
      detail: "Clarification: the conditions that a composite function exists.",
    },
    {
      topic: "Functions",
      level: "HL only",
      detail: "Clarification: polynomial division and factorisation to solve polynomial equations and inequations.",
    },
    {
      topic: "Geometry",
      level: "SL and HL",
      detail: "Exact values of trigonometric ratios are now given in the formula booklet.",
    },
    {
      topic: "Probability and statistics",
      level: "SL and HL",
      detail: "Construction of statistical representations is no longer required; only interpretation.",
    },
    {
      topic: "Probability and statistics",
      level: "SL and HL",
      detail: "\u201CExpected value (mean)\u201D is now referred to as \u201Cexpected mean\u201D.",
    },
    {
      topic: "Probability and statistics",
      level: "SL and HL",
      detail: "Finding P(B|A) from P(A|B) for two events is explicitly stated.",
    },
  ],
  added: [],
  assessment: [
    { level: "SL", text: "Papers 1 and 2 will have a maximum of 75 marks each, 90 minutes each." },
    { level: "HL", text: "Papers 1 and 2 will have a maximum of 100 marks each, 120 minutes each." },
    { level: "HL", text: "Paper 3 will have a maximum of 50 marks, and the time for the paper is reduced to 60 minutes." },
    { level: "SL and HL", text: "SL and HL are graded against the same internal assessment criteria, and a maximum word count replaces a page count." },
  ],
};

const AI = {
  removed: [
    // Functions (p. 13)
    { topic: "Functions", level: "SL only", detail: "All reference to inverse functions, including reflection in y = x." },
    {
      topic: "Functions",
      level: "HL only",
      detail: "Explicit references to half-life, scaling, log-log and semi-log graphs.",
    },
    // Number and algebra (p. 13)
    { topic: "Number and algebra", level: "SL and HL", detail: "Use of sigma notation." },
    { topic: "Number and algebra", level: "SL and HL", detail: "Calculating the real value of an investment." },
    { topic: "Number and algebra", level: "SL only", detail: "Base e and logarithms." },
    { topic: "Number and algebra", level: "HL only", detail: "Complex numbers." },
    {
      topic: "Number and algebra",
      level: "HL only",
      detail: "Linear equations in the form Ax = b to solve systems of equations.",
    },
    // Geometry (p. 14)
    { topic: "Geometry", level: "SL and HL", detail: "Three-figure bearings from prior knowledge." },
    { topic: "Geometry", level: "SL and HL", detail: "Addition of a site to an existing Voronoi diagram." },
    { topic: "Geometry", level: "HL only", detail: "Vector product." },
    { topic: "Geometry", level: "HL only", detail: "Perpendicular component of a vector." },
    { topic: "Geometry", level: "HL only", detail: "In degree and out degree of a directed graph." },
    { topic: "Geometry", level: "HL only", detail: "Tree and cycle algorithms." },
    { topic: "Geometry", level: "HL only", detail: "Kruskal's algorithm (only Prim's remains)." },
    // Probability and statistics (pp. 15-16)
    { topic: "Probability and statistics", level: "SL and HL", detail: "Bias and reliability." },
    { topic: "Probability and statistics", level: "SL only", detail: "Variance." },
    { topic: "Probability and statistics", level: "SL and HL", detail: "Quartiles of discrete data." },
    { topic: "Probability and statistics", level: "SL and HL", detail: "Variance of a binomial distribution." },
    {
      topic: "Probability and statistics",
      level: "SL only",
      detail: "The notation N(mean, standard deviation squared) is removed; parameters, mean and standard deviation will be given to be used with technology.",
    },
    {
      topic: "Probability and statistics",
      level: "HL only",
      detail: "Design of valid data collection methods, selecting relevant variables from many variables, choosing relevant and appropriate data to analyse, reliability and validity tests.",
    },
    { topic: "Probability and statistics", level: "HL only", detail: "Sum of square residuals." },
    { topic: "Probability and statistics", level: "HL only", detail: "Poisson distribution." },
    {
      topic: "Probability and statistics",
      level: "HL only",
      detail: "Test for population mean using normal distribution and known variance.",
    },
    { topic: "Probability and statistics", level: "HL only", detail: "Test for population mean using Poisson distribution." },
    { topic: "Probability and statistics", level: "HL only", detail: "Test for population PMCC." },
    // Calculus (p. 16)
    {
      topic: "Calculus",
      level: "SL and HL",
      detail: "Tangents and normal at a given point and their equations.",
    },
    { topic: "Calculus", level: "SL and HL", detail: "Approximating areas using the trapezoidal rule." },
    { topic: "Calculus", level: "HL only", detail: "Explicit reference to the second derivative test." },
    { topic: "Calculus", level: "HL only", detail: "Second-order differential equations." },
  ],
  changed: [
    { topic: "Functions", level: "SL and HL", detail: "The term \u201Csinusoidal\u201D is now \u201Ctrigonometric\u201D." },
    { topic: "Functions", level: "HL only", detail: "Inclusion of the terminology \u201Cone-to-one\u201D." },
    { topic: "Functions", level: "HL only", detail: "The term \u201Cstretch\u201D is now \u201Cdilation\u201D." },
    {
      topic: "Functions",
      level: "HL only",
      detail: "Clarification: the conditions that a composite function exists are explicitly required.",
    },
    { topic: "Number and algebra", level: "SL and HL", detail: "A \u201Cseries\u201D is now referred to as a \u201Csum of a sequence\u201D." },
    { topic: "Number and algebra", level: "HL only", detail: "Logarithms only to base 10 and base e." },
    {
      topic: "Geometry",
      level: "HL only",
      detail: "No formulae given for transformations with matrices: only rotation of +/\u221290 degrees, 180 degrees, reflection in axes, and reflection in y = x.",
    },
    {
      topic: "Geometry",
      level: "HL only",
      detail: "Clarification: dilations and enlargements have scale factor a > 0, and negative enlargements/dilations are considered to be composite transformations.",
    },
    { topic: "Geometry", level: "HL only", detail: "Vector equation of a line limited to kinematic problems." },
    { topic: "Geometry", level: "HL only", detail: "The term \u201Cadjacency table\u201D was changed to \u201Cadjacency matrix\u201D." },
    {
      topic: "Geometry",
      level: "HL only",
      detail: "The \u201CChinese postman problem\u201D is renamed to the \u201Croute inspection problem\u201D.",
    },
    {
      topic: "Probability and statistics",
      level: "SL and HL",
      detail: "Use of \u201Cexpected mean\u201D instead of \u201Cexpected value (mean)\u201D.",
    },
    {
      topic: "Probability and statistics",
      level: "SL and HL",
      detail: "\u201CPearson product-moment correlation coefficient\u201D is referred to as the \u201Cproduct-moment correlation coefficient (PMCC)\u201D.",
    },
    { topic: "Probability and statistics", level: "SL and HL", detail: "Conditional probabilities do not require the formula." },
    {
      topic: "Probability and statistics",
      level: "SL only",
      detail: "In examinations at this level, expected data or the expected proportions in each category will be given for the goodness of fit test.",
    },
    {
      topic: "Probability and statistics",
      level: "SL and HL",
      detail: "Clarification: standard deviation will not be assessed for grouped data.",
    },
    { topic: "Probability and statistics", level: "SL and HL", detail: "Clarification: only the p value is required to interpret a result." },
    {
      topic: "Probability and statistics",
      level: "HL only",
      detail: "Chi-squared goodness of fit restricted to binomial and normal distribution with parameters given (degrees of freedom always n \u2212 1).",
    },
    {
      topic: "Probability and statistics",
      level: "HL only",
      detail: "Clarification: Type I and II tests are only for use with a binomial distribution.",
    },
    {
      topic: "Probability and statistics",
      level: "HL only",
      detail: "Clarification: steady state using long-term probabilities calculated by repeated multiplication of the transition matrix.",
    },
    {
      topic: "Calculus",
      level: "HL only",
      detail: "Due to the removal of complex numbers, a formula using the trace and determinant of a matrix has been included to interpret the nature of equilibrium points.",
    },
  ],
  added: [
    {
      topic: "Geometry",
      level: "HL only",
      detail: "The trace of a matrix (needed for phase portraits).",
    },
  ],
  assessment: [
    { level: "SL", text: "Papers 1 and 2 will have a maximum of 75 marks each, 90 minutes each." },
    { level: "HL", text: "Papers 1 and 2 will have a maximum of 100 marks each, 120 minutes each." },
    { level: "HL", text: "Paper 3 will have a maximum of 50 marks, and the time for the paper is reduced to 60 minutes." },
    { level: "SL and HL", text: "SL and HL are graded against the same internal assessment criteria, and a maximum word count replaces a page count." },
  ],
};

/** Rows for one course at one level, with the level notes folded in. */
export function changesFor(course, level) {
  const src = course === "AA" ? AA : AI;
  // keep "SL and HL" rows, plus rows that name the level in question
  const keep = r => r.level === "SL and HL" || r.level === `${level} only`;
  const strip = r => ({
    topic: r.topic,
    level: r.level === "SL and HL" ? "SL and HL" : r.level.replace(" only", ""),
    detail: r.detail,
  });
  return {
    removed: src.removed.filter(keep).map(strip),
    changed: src.changed.filter(keep).map(strip),
    added: src.added.filter(keep).map(strip),
    assessment: src.assessment
      .filter(a => a.level === "SL and HL" || a.level === level)
      .map(a => a.text),
  };
}

export { AA, AI };
