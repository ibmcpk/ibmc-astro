/**
 * MYP standard mathematics — topical practice, Set A.
 *
 * Written for this site: the questions are IBMC's own, in the shape of an MYP
 * eAssessment paper (numbered questions, parts lettered, marks per part, no
 * calculator assumed for Number), not transcriptions of any IB paper. MYP past
 * papers are not released by the IB, so nothing here is claimed to be one.
 *
 * Marking follows the MYP mathematics assessment criteria:
 *
 *   Criterion A  Knowing and understanding
 *   Criterion B  Investigating patterns
 *   Criterion C  Communicating
 *   Criterion D  Applying mathematics in real-life contexts
 *
 * Each part carries (M1) for a correct method, (A1) for a correct answer and
 * (R1) for a correct reason or justification, the convention candidates meet in
 * MYP and DP marking. A part whose answer rests on an earlier part is marked
 * "follow through", so an error early in a question is not punished twice.
 *
 * Sources for topic scope, levels and command terms: the IB MYP mathematics
 * guide (standard mathematics, years 4–5). Topic headings here are the guide's.
 */

import {
  triangleFigure,
  cylinderFigure,
  sasTriangleFigure,
  dataTable,
} from "./myp-math-practice.mjs";

export const SET = {
  label: "Set A",
  title: "MYP standard mathematics · topical practice, Set A",
  kicker: "MYP · Standard mathematics · Years 4–5",
  lead: "Five topical practice papers for the week: Number, Algebra, Geometry, Statistics and Probability. Results are marked like an examination: method and answer marks, with follow through, and the full marking scheme at the end of each paper.",
};

/** Topic keys, in the order they are published through the week. */
export const TOPICS = ["number", "algebra", "geometry", "statistics", "probability"];

/**
 * A question is
 *   { n, context, parts: [{ label, text, marks, answer: [lines], criteria, source? }] }
 *
 * `text` and each line of `answer` may contain the inline maths of lib.mjs:
 * fractions, roots, powers, subscripts and the Greek and set symbols.
 * `source` is the guide or figure a context rests on, printed under the stem.
 */
export const SETS = {
  number: {
    slug: "myp-math-practice-number-set-a",
    day: "Monday",
    title: "MYP standard mathematics · Number practice paper (Set A)",
    subject: "MYP standard mathematics practice: number",
    meta: "5 questions · 33 marks · 45 minutes · marking scheme at the end",
    quotes: [
      "Life is vocation, not vacation.",
      "The voracious cannot be veracious.",
    ],
    time: "45 minutes",
    marks: 31,
    intro:
      "Number, in the MYP standard course, is where most marks are lost to unfinished arithmetic rather than to method. Work every part without a calculator unless a part says otherwise, and write the unit on every answer that has one.",
    questions: [
      {
        n: 1,
        context:
          "A school canteen buys rice in 12.5 kg sacks and repacks it into 250 g bags for the tuck shop.",
        parts: [
          {
            label: "a",
            text: "How many bags can be filled from one sack?",
            marks: 2,
            answer: ["12.5 kg = 12 500 g (M1)", "12 500 ÷ 250 = 50 bags (A1)"],
          },
          {
            label: "b",
            text: "The canteen needs 640 bags for the week. How many sacks must it buy?",
            marks: 2,
            answer: [
              "640 ÷ 50 = 12.8 (M1)",
              "13 sacks: 12 sacks make only 600 bags (A1)",
            ],
          },
          {
            label: "c",
            text: "One sack costs 3 250 rupees. What is the cost of the rice in one bag, to the nearest rupee?",
            marks: 2,
            answer: ["3 250 ÷ 50 = 65 (M1)", "65 rupees per bag (A1)"],
          },
        ],
      },
      {
        n: 2,
        context:
          "A shop advertises a jacket at 6 400 rupees with 15% off. The sales tax of 5% is then added to the reduced price.",
        parts: [
          {
            label: "a",
            text: "Find the price after the 15% discount.",
            marks: 2,
            answer: ["6 400 × 0.85 = 5 440 (M1)", "5 440 rupees (A1)"],
          },
          {
            label: "b",
            text: "Find the final price the customer pays.",
            marks: 2,
            answer: ["5 440 × 1.05 = 5 712 (M1)", "5 712 rupees (A1)"],
          },
          {
            label: "c",
            text: "A friend says the customer saved 10% overall. Is the friend right? Show the overall change as a single percentage.",
            marks: 3,
            answer: [
              "6 400 - 5 712 = 688 saved (M1)",
              "688 ÷ 6 400 = 0.1075 (M1)",
              "10.75%, so the friend is wrong: 15% off then 5% on is not 10% off (A1)",
            ],
          },
        ],
      },
      {
        n: 3,
        context: "Work without a calculator.",
        parts: [
          {
            label: "a",
            text: "Write 0.000 42 in standard form.",
            marks: 1,
            answer: ["4.2 × 10^{-4} (A1)"],
          },
          {
            label: "b",
            text: "Evaluate (3 × 10^{5}) ÷ (6 × 10^{-2}), giving the answer in standard form.",
            marks: 3,
            answer: [
              "[frac 3 / 6] = 0.5 (M1)",
              "10^{5} ÷ 10^{-2} = 10^{7} (M1)",
              "5 × 10^{6} (A1)",
            ],
          },
          {
            label: "c",
            text: "The mass of one grain of sand is 2.5 × 10^{-5} kg. Write, in standard form, the mass of 4 × 10^{8} grains.",
            marks: 2,
            answer: ["2.5 × 4 = 10 and 10^{-5} × 10^{8} = 10^{3} (M1)", "1 × 10^{4} kg (A1)"],
          },
        ],
      },
      {
        n: 4,
        context: "A water tank holds 2.4 m^{3} when full.",
        parts: [
          {
            label: "a",
            text: "How many litres is that, given that 1 m^{3} = 1 000 litres?",
            marks: 1,
            answer: ["2 400 litres (A1)"],
          },
          {
            label: "b",
            text: "A tap fills the tank at 8 litres per minute. How long does it take to fill an empty tank? Give the answer in hours and minutes.",
            marks: 3,
            answer: [
              "2 400 ÷ 8 = 300 minutes (M1)",
              "300 ÷ 60 = 5 hours (M1)",
              "5 hours, 0 minutes (A1)",
            ],
          },
          {
            label: "c",
            text: "The tank leaks at 0.5 litres per minute. With the tap running and the leak open, how long does the tank take to fill?",
            marks: 2,
            answer: [
              "net rate 8 - 0.5 = 7.5 litres per minute (M1)",
              "2 400 ÷ 7.5 = 320 minutes, i.e. 5 hours 20 minutes (A1)",
            ],
          },
        ],
      },
      {
        n: 5,
        context:
          "The population of a district was 480 000 at the start of 2021 and 528 000 at the start of 2026.",
        parts: [
          {
            label: "a",
            text: "Find the percentage increase over the five years.",
            marks: 2,
            answer: ["48 000 ÷ 480 000 = 0.1 (M1)", "10% (A1)"],
          },
          {
            label: "b",
            text: "Assuming the same percentage increase every five years, find the expected population at the start of 2031.",
            marks: 2,
            answer: ["528 000 × 1.1 (M1)", "580 800 (A1)"],
          },
          {
            label: "c",
            text: "Explain why the increase in the second five years is larger than in the first, although the percentage is the same.",
            marks: 2,
            answer: [
              "the increase is a percentage of a larger population (R1)",
              "48 000 against 52 800 (A1)",
            ],
          },
        ],
      },
    ],
  },

  algebra: {
    slug: "myp-math-practice-algebra-set-a",
    day: "Tuesday",
    title: "MYP standard mathematics · Algebra practice paper (Set A)",
    subject: "MYP standard mathematics practice: algebra",
    meta: "5 questions · 36 marks · 45 minutes · marking scheme at the end",
    quotes: [
      "Truth is stronger than faction.",
      "Choose your tie for its utility in cleaning your spectacles.",
    ],
    time: "45 minutes",
    marks: 36,
    intro:
      "Substitute before you simplify, and simplify before you solve. In this paper four of the five questions end in an interpretation, so an answer that stops at x = 4 has not finished the question.",
    questions: [
      {
        n: 1,
        context: "A taxi charges a fixed 250 rupees plus 60 rupees for each kilometre travelled.",
        parts: [
          {
            label: "a",
            text: "Write a formula for the fare [m F], in rupees, for a journey of [m d] kilometres.",
            marks: 2,
            answer: ["F = 250 + 60d (M1 for 60d)", "the whole formula correct, with F and d (A1)"],
          },
          {
            label: "b",
            text: "Find the fare for a 14 km journey.",
            marks: 1,
            answer: ["250 + 60 × 14 = 1 090 rupees (A1)"],
          },
          {
            label: "c",
            text: "A passenger pays 1 630 rupees. How far did the passenger travel?",
            marks: 2,
            answer: [
              "(1 630 - 250) ÷ 60 (M1)",
              "23 km (A1)",
            ],
          },
          {
            label: "d",
            text: "A second company charges 400 rupees plus 45 rupees per kilometre. For what distance do the two companies charge the same?",
            marks: 3,
            answer: [
              "250 + 60d = 400 + 45d (M1)",
              "15d = 150 (M1)",
              "d = 10 km (A1)",
            ],
          },
        ],
      },
      {
        n: 2,
        context: "Expand and simplify.",
        parts: [
          {
            label: "a",
            text: "[m 3(2x − 5) − 2(x − 7)]",
            marks: 3,
            answer: ["[m 6x − 15 − 2x + 14] (M1)", "both brackets expanded correctly, signs included (M1)", "[m 4x − 1] (A1)"],
          },
          {
            label: "b",
            text: "[m (x + 6)(x − 2)]",
            marks: 2,
            answer: ["[m x]^{2}[m − 2x + 6x − 12] (M1)", "[m x]^{2}[m + 4x − 12] (A1)"],
          },
          {
            label: "c",
            text: "[m (2x − 3)]^{2}",
            marks: 2,
            answer: [
              "[m 4x]^{2}[m − 6x − 6x + 9] (M1): the middle term is not zero",
              "[m 4x]^{2}[m − 12x + 9] (A1)",
            ],
          },
        ],
      },
      {
        n: 3,
        context: "Solve for [m x].",
        parts: [
          {
            label: "a",
            text: "[m 5x − 9 = 3x + 7]",
            marks: 2,
            answer: ["[m 2x = 16] (M1)", "[m x = 8] (A1)"],
          },
          {
            label: "b",
            text: "[m x/3 + 2 = x/4 + 5]",
            marks: 3,
            answer: [
              "multiply by 12: [m 4x + 24 = 3x + 60] (M1)",
              "[m 4x − 3x = 60 − 24] (M1)",
              "[m x = 36] (A1)",
            ],
          },
          {
            label: "c",
            text: "[m 3(2x − 1) = 4(x + 5)]",
            marks: 3,
            answer: ["[m 6x − 3 = 4x + 20] (M1)", "[m 2x = 23] (M1)", "[m x = 11.5] (A1)"],
          },
        ],
      },
      {
        n: 4,
        context:
          "A rectangular vegetable plot is 3 m longer than it is wide. Its area is 54 m^{2}.",
        parts: [
          {
            label: "a",
            text: "Taking the width as [m w] metres, write an equation in [m w].",
            marks: 2,
            answer: ["the width is [m w] so the length is [m w + 3] (M1)", "[m w(w + 3) = 54] (A1)"],
          },
          {
            label: "b",
            text: "Solve the equation by factorising.",
            marks: 3,
            answer: [
              "[m w]^{2}[m + 3w − 54 = 0] (M1)",
              "[m (w + 9)(w − 6) = 0] (M1)",
              "[m w = 6], rejecting [m w = −9] as a length cannot be negative (A1)",
            ],
          },
          {
            label: "c",
            text: "State the dimensions of the plot and check them against the area.",
            marks: 2,
            answer: ["6 m by 9 m (A1)", "6 × 9 = 54 m^{2} (R1)"],
          },
        ],
      },
      {
        n: 5,
        context:
          "A phone plan costs 1 200 rupees a month plus 4 rupees for each minute beyond 300 minutes.",
        parts: [
          {
            label: "a",
            text: "Write the monthly bill [m B] as a function of the minutes used [m m], for [m m > 300].",
            marks: 2,
            answer: ["[m B = 1 200 + 4(m − 300)] (M1)", "[m B = 4m] (A1) for [m m > 300]"],
          },
          {
            label: "b",
            text: "One month the bill was 2 000 rupees. How many minutes were used?",
            marks: 2,
            answer: ["[m 2 000 = 4m] (M1, following through)", "500 minutes (A1)"],
          },
          {
            label: "c",
            text: "A second plan charges 2 000 rupees for unlimited minutes. For what use is the first plan cheaper?",
            marks: 2,
            answer: ["[m 4m < 2 000] (M1)", "under 500 minutes (A1, follow through)"],
          },
        ],
      },
    ],
  },

  geometry: {
    slug: "myp-math-practice-geometry-set-a",
    day: "Wednesday",
    title: "MYP standard mathematics · Geometry practice paper (Set A)",
    subject: "MYP standard mathematics practice: geometry and trigonometry",
    meta: "5 questions · 33 marks · 45 minutes · marking scheme at the end",
    quotes: [
      "The East is content without form; the West is form without content.",
      "To be resigned is not to resign.",
    ],
    time: "45 minutes",
    marks: 33,
    intro:
      "A diagram is part of the answer: label what you are given, mark the right angle, and name the theorem or rule you used. Answers in this paper are expected to 3 significant figures unless the question says otherwise.",
    questions: [
      {
        n: 1,
        context:
          "A right-angled triangle has legs of 9 cm and 12 cm. A second triangle is similar to it and has a hypotenuse of 30 cm.",
        parts: [
          {
            label: "a",
            text: "Find the hypotenuse of the first triangle.",
            marks: 2,
            blank: (doc, y) =>
              triangleFigure(doc, y, { vertical: "12 cm", horizontal: "9 cm", hypotenuse: "?", label: "" }),
            answer: ["9^{2} + 12^{2} = 225 (M1)", "15 cm (A1)"],
          },
          {
            label: "b",
            text: "Find the scale factor between the triangles.",
            marks: 1,
            answer: ["30 ÷ 15 = 2 (A1)"],
          },
          {
            label: "c",
            text: "Find the area of the second triangle.",
            marks: 2,
            answer: [
              "area of the first = [frac 1 / 2] × 9 × 12 = 54 cm^{2}, area scales as the square of the length factor (M1)",
              "54 × 4 = 216 cm^{2} (A1)",
            ],
          },
        ],
      },
      {
        n: 2,
        context:
          "A ladder 4.5 m long leans against a vertical wall, with its foot 1.8 m from the wall.",
        parts: [
          {
            label: "a",
            text: "How far up the wall does the ladder reach? Give the answer to 2 decimal places.",
            marks: 3,
            blank: (doc, y) =>
              triangleFigure(doc, y, {
                vertical: "?",
                horizontal: "1.8 m",
                hypotenuse: "4.5 m",
                label: "The wall is vertical and the ground horizontal.",
              }),
            answer: [
              "4.5^{2} - 1.8^{2} = 20.25 - 3.24 = 17.01 (M1)",
              "[sqrt 17.01] (M1)",
              "4.12 m (A1)"],
          },
          {
            label: "b",
            text: "Find the angle the ladder makes with the ground.",
            marks: 2,
            answer: ["cos θ = 1.8 ÷ 4.5 (M1)", "θ = 66.4° (A1)"],
          },
          {
            label: "c",
            text: "Safety guidance says the foot of a ladder should be about one quarter of its length from the wall. Is this ladder set safely? Justify your answer.",
            marks: 2,
            answer: [
              "one quarter of 4.5 is 1.125 m, and the foot is at 1.8 m (M1)",
              "no: it is further out than the guidance, so it is less steep than intended (R1)"],
          },
        ],
      },
      {
        n: 3,
        context:
          "A cylindrical water drum has radius 35 cm and height 90 cm.",
        parts: [
          {
            label: "a",
            text: "Find the volume of the drum in litres, using π = 3.142. (1 000 cm^{3} = 1 litre.)",
            marks: 3,
            blank: (doc, y) => cylinderFigure(doc, y, { radius: "35 cm", height: "90 cm" }),
            answer: [
              "3.142 × 35^{2} × 90 = 346 353 cm^{3} to the nearest whole number (M1)",
              "divide by 1 000 (M1)",
              "346 litres (A1)"],
          },
          {
            label: "b",
            text: "The drum is painted on its curved surface only. Find the area painted, in m^{2}.",
            marks: 2,
            answer: ["2 × 3.142 × 0.35 × 0.9 = 1.98 (M1)", "1.98 m^{2} (A1)"],
          },
          {
            label: "c",
            text: "Water is poured in at 20 litres per minute. How long does the drum take to fill? Give the answer in minutes and seconds.",
            marks: 2,
            answer: ["346 ÷ 20 = 17.3 minutes (M1)", "17 minutes 18 seconds (A1)"],
          },
        ],
      },
      {
        n: 4,
        context:
          "In triangle ABC, the angle at B is 40°, AB = 9.4 cm and BC = 12.6 cm.",
        parts: [
          {
            label: "a",
            text: "Find the area of the triangle.",
            marks: 2,
            blank: (doc, y) =>
              sasTriangleFigure(doc, y, { a: "9.4 cm", c: "12.6 cm", angle: "40°" }),
            answer: ["[frac 1 / 2] × 9.4 × 12.6 × sin 40° (M1)", "38.1 cm^{2} (A1)"],
          },
          {
            label: "b",
            text: "Find the length of AC.",
            marks: 3,
            answer: [
              "AC^{2} = 9.4^{2} + 12.6^{2} - 2 × 9.4 × 12.6 × cos 40° (M1)",
              "= 88.36 + 158.76 - 181.54 = 65.58 (M1)",
              "8.10 cm (A1)"],
          },
          {
            label: "c",
            text: "Find the angle at A.",
            marks: 2,
            answer: [
              "[frac sin A / 12.6] = [frac sin 40° / 8.098] (M1)",
              "A = 90° to the nearest degree, almost exactly a right angle (A1)"],
          },
        ],
      },
      {
        n: 5,
        context:
          "A field is drawn on a map at a scale of 1 : 2 500. On the map it measures 6.4 cm by 4.2 cm.",
        parts: [
          {
            label: "a",
            text: "Find the real dimensions of the field in metres.",
            marks: 2,
            answer: ["6.4 × 2 500 = 16 000 cm = 160 m (M1)", "160 m by 105 m (A1)"],
          },
          {
            label: "b",
            text: "Find the real area in hectares. (1 hectare = 10 000 m^{2}.)",
            marks: 2,
            answer: ["160 × 105 = 16 800 m^{2} (M1)", "1.68 hectares (A1)"],
          },
          {
            label: "c",
            text: "A path 2 m wide runs inside the field along all four sides. Find the area left for planting.",
            marks: 3,
            answer: [
              "inner rectangle 156 m by 101 m (M1)",
              "156 × 101 = 15 756 m^{2} (M1)",
              "1.5756 hectares, i.e. about 1.58 hectares (A1)"],
          },
        ],
      },
    ],
  },

  statistics: {
    slug: "myp-math-practice-statistics-set-a",
    day: "Thursday",
    title: "MYP standard mathematics · Statistics practice paper (Set A)",
    subject: "MYP standard mathematics practice: statistics",
    meta: "4 questions · 30 marks · 40 minutes · marking scheme at the end",
    quotes: [
      "Use silence to suffocate falsehood, not truth.",
      "How easy it is to forget how easy it is to forget!",
    ],
    time: "40 minutes",
    marks: 30,
    intro:
      "Show the working for every average, not only the answer: a mean, median and mode that do not agree is information, not a mistake. Charts must carry a title and labelled axes.",
    questions: [
      {
        n: 1,
        context:
          "The numbers of books borrowed from a school library on each of 15 days were:\n12, 8, 15, 9, 21, 12, 7, 14, 12, 18, 9, 11, 13, 12, 16",
        parts: [
          {
            label: "a",
            text: "Find the mean, correct to 1 decimal place.",
            marks: 2,
            answer: ["sum = 189 (M1)", "189 ÷ 15 = 12.6 (A1)"],
          },
          {
            label: "b",
            text: "Find the median and the mode.",
            marks: 2,
            answer: [
              "ordered, the 8th value is 12, so the median is 12 (A1)",
              "the mode is 12, appearing four times (A1)"],
          },
          {
            label: "c",
            text: "The 15th day's figure was 16. Which average, if any, must change if it is corrected to 61? Explain.",
            marks: 3,
            answer: [
              "the mean changes: the sum becomes 234, mean 15.6 (M1)",
              "the median stays 12, because 61 is still the largest value (M1)",
              "the mode stays 12 (R1)"],
          },
          {
            label: "d",
            text: "Why is the corrected figure of 61 probably a recording error rather than a real day's borrowing?",
            marks: 1,
            answer: ["it is far outside the range of the other 14 days (R1)"],
          },
        ],
      },
      {
        n: 2,
        context: "The heights, in cm, of 40 students are grouped as in the table below.",
        parts: [
          {
            label: "",
            text: "",
            marks: 0,
            blank: (doc, y) =>
              dataTable(doc, y, {
                header: ["Height (cm)", "140–150", "150–160", "160–170", "170–180"],
                rows: [["Frequency", "4", "11", "18", "7"]],
                widths: [90, 78, 78, 78, 78],
              }),
          },
          {
            label: "a",
            text: "Write down the modal class and the class containing the median.",
            marks: 2,
            answer: [
              "modal class 160–170, the largest frequency (A1)",
              "the median lies between the 20th and 21st values, i.e. in 160–170 (A1)"],
          },
          {
            label: "b",
            text: "Estimate the mean height using the mid-interval values.",
            marks: 3,
            answer: [
              "mid-values 145, 155, 165, 175 (M1)",
              "4 × 145 + 11 × 155 + 18 × 165 + 7 × 175 = 6 425 (M1)",
              "6 425 ÷ 40 = 160.6 cm (A1)"],
          },
          {
            label: "c",
            text: "Explain why the median class is a safer summary than the mean if one height was mis-recorded as 17 cm.",
            marks: 2,
            answer: [
              "the mean uses the value itself, so a very small value pulls it down (R1)",
              "the median depends only on position, so it barely moves (R1)"],
          },
        ],
      },
      {
        n: 3,
        context:
          "A student records her daily study time, in minutes, for one school week: 45, 60, 50, 75, 120.",
        parts: [
          {
            label: "a",
            text: "Find the range and the interquartile range of these five values.",
            marks: 3,
            answer: [
              "range 120 - 45 = 75 minutes (A1)",
              "lower quartile 50, upper quartile 75 (M1)",
              "interquartile range 25 minutes (A1)"],
          },
          {
            label: "b",
            text: "She says she studies 70 minutes a day 'on average'. Use the mean and the median to comment on that claim.",
            marks: 3,
            answer: [
              "mean = 350 ÷ 5 = 70 minutes (M1)",
              "median = 60 minutes (A1)",
              "the mean is lifted by the 120-minute day, so 60 is the more typical day (R1)"],
          },
          {
            label: "c",
            text: "Next week she studies 10 minutes more every day. State the new mean and median without recalculating them, and explain.",
            marks: 2,
            answer: [
              "mean 80, median 70 (A1)",
              "adding a constant to every value adds it to both, and does not change their positions (R1)"],
          },
        ],
      },
      {
        n: 4,
        context:
          "Two classes sit the same test. Class 1 has a mean of 62 marks with a standard deviation of 8; Class 2 has a mean of 62 with a standard deviation of 15.",
        parts: [
          {
            label: "a",
            text: "Explain what the standard deviation measures.",
            marks: 2,
            answer: [
              "the spread of the marks about the mean (R1)",
              "a typical distance from the mean, in the same units as the marks (R1)"],
          },
          {
            label: "b",
            text: "A parent says the two classes 'did the same'. Respond, using both numbers.",
            marks: 2,
            answer: [
              "the averages agree (A1)",
              "but Class 2's marks are far more spread out, so its results are less predictable and one pupil's mark says less about the class (R1)"],
          },
          {
            label: "c",
            text: "A pupil in Class 1 scores 78. Another pupil in Class 2 also scores 78. Which mark is the better result within its class? Justify with the standard deviations.",
            marks: 3,
            answer: [
              "Class 1: 16 above the mean, i.e. 2 standard deviations (M1)",
              "Class 2: 16 above the mean, i.e. about 1.07 standard deviations (M1)",
              "so the Class 1 mark is the better relative result (A1)"],
          },
        ],
      },
    ],
  },

  probability: {
    slug: "myp-math-practice-probability-set-a",
    day: "Friday",
    title: "MYP standard mathematics · Probability practice paper (Set A)",
    subject: "MYP standard mathematics practice: probability",
    meta: "4 questions · 30 marks · 40 minutes · marking scheme at the end",
    quotes: [
      "Reverence is the opposite of reverie.",
      "Formalism is an excuse.",
    ],
    time: "40 minutes",
    marks: 30,
    intro:
      "Write the sample space before you count it, and give every probability as a fraction, a decimal and a percentage at least once in the paper. Where a question says 'with replacement', say so in your working: it is the assumption the marks rest on.",
    questions: [
      {
        n: 1,
        context:
          "A bag holds 6 red, 4 blue and 5 green counters. One counter is taken at random.",
        parts: [
          {
            label: "a",
            text: "Find the probability that it is blue.",
            marks: 1,
            answer: ["[frac 4 / 15], i.e. 0.267 to 3 significant figures (A1)"],
          },
          {
            label: "b",
            text: "Find the probability that it is not green.",
            marks: 2,
            answer: ["1 - [frac 5 / 15] (M1)", "[frac 10 / 15] = [frac 2 / 3] (A1)"],
          },
          {
            label: "c",
            text: "Two counters are taken, one after the other, without replacement. Find the probability that both are red.",
            marks: 3,
            answer: [
              "first red [frac 6 / 15] (M1)",
              "second red [frac 5 / 14]: one red counter has gone (M1)",
              "[frac 6 / 15] × [frac 5 / 14] = [frac 30 / 210] = [frac 1 / 7] (A1)"],
          },
          {
            label: "d",
            text: "Find the probability that the two counters are of different colours.",
            marks: 2,
            answer: [
              "1 - P(same colour) (M1)",
              "P(same colour) = [frac 6 / 15]×[frac 5 / 14] + [frac 4 / 15]×[frac 3 / 14] + [frac 5 / 15]×[frac 4 / 14] = [frac 62 / 210]",
              "1 - [frac 62 / 210] = [frac 148 / 210] = [frac 74 / 105] (A1)",],
          },
        ],
      },
      {
        n: 2,
        context:
          "A fair six-sided die and a fair coin are thrown at the same time.",
        parts: [
          {
            label: "a",
            text: "Draw or list the sample space.",
            marks: 2,
            answer: [
              "12 outcomes: each of 1–6 with H or T (M1)",
              "all twelve listed or shown in a table (A1)"],
          },
          {
            label: "b",
            text: "Find the probability of a head and an even number.",
            marks: 2,
            answer: ["[frac 3 / 12] (M1)", "[frac 1 / 4] (A1)"],
          },
          {
            label: "c",
            text: "Explain, using the sample space, whether these two events are independent.",
            marks: 2,
            answer: [
              "P(H and even) = [frac 1 / 4] = P(H) × P(even) = [frac 1 / 2] × [frac 1 / 2] (M1)",
              "so they are independent; the die does not change the coin (R1)"],
          },
        ],
      },
      {
        n: 3,
        context:
          "A weather station's records for 200 days in the same month show: rain on 60 days, cloud but no rain on 90 days, clear on the remaining 50 days. Rain is forecast correctly on 80% of the days it rains and forecast incorrectly on 10% of the days it does not rain.",
        parts: [
          {
            label: "a",
            text: "Find the probability that a randomly chosen day has rain.",
            marks: 1,
            answer: ["[frac 60 / 200] = 0.3 (A1)"],
          },
          {
            label: "b",
            text: "Find the probability that a randomly chosen day has a rain forecast.",
            marks: 3,
            answer: [
              "P(rain and forecast) = 0.3 × 0.8 = 0.24 (M1)",
              "P(no rain and forecast) = 0.7 × 0.1 = 0.07 (M1)",
              "0.24 + 0.07 = 0.31 (A1)"],
          },
          {
            label: "c",
            text: "Given that rain is forecast, find the probability that it actually rains.",
            marks: 3,
            answer: [
              "[frac 0.24 / 0.31] (M1, conditional probability)",
              "= [frac 24 / 31] (M1, follow through on part b)",
              "0.774, about 77% (A1)"],
          },
          {
            label: "d",
            text: "Comment on the forecast's usefulness for a school deciding whether to hold games outside.",
            marks: 2,
            answer: [
              "when rain is forecast it rains about three times in four (A1)",
              "so a forecast of rain is worth acting on, but it is wrong often enough that a wet-weather plan is still needed (R1)"],
          },
        ],
      },
      {
        n: 4,
        context:
          "In a class of 30 pupils, 18 study French, 12 study Spanish and 5 study both.",
        parts: [
          {
            label: "a",
            text: "Draw a two-way table or a Venn diagram for this information, and state how many study neither language.",
            marks: 3,
            answer: [
              "18 + 12 - 5 = 25 study at least one (M1)",
              "30 - 25 = 5 study neither (A1)",
              "correct table or diagram with all four regions (A1)"],
          },
          {
            label: "b",
            text: "A pupil is chosen at random. Find the probability that the pupil studies French but not Spanish.",
            marks: 2,
            answer: ["13 pupils study French only (M1)", "[frac 13 / 30] (A1)"],
          },
          {
            label: "c",
            text: "Given that a chosen pupil studies Spanish, find the probability that they also study French.",
            marks: 2,
            answer: ["5 of the 12 pupils who study Spanish also study French (M1)", "[frac 5 / 12] (A1)"],
          },
        ],
      },
    ],
  },
};
