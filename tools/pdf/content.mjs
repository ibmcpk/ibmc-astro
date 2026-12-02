/**
 * Source text for the IBMC science resources.
 *
 * Everything here is taken from the IB MYP Sciences guide (MYP320, for use from
 * September 2014 / January 2015) — page references are to the printed guide.
 * Wording is the guide's own; only the layout is ours.
 */

/* ---------------------------------------------------------------- *
 * MYP physics formula sheet — guide pp. 55–56
 * ---------------------------------------------------------------- */
export const PHYSICS_FORMULAS = [
  ["Density", "density = mass / volume", "\\rho = m/v", "kg m^{−3}"],
  ["Force", "force = mass × acceleration", "F = ma", "N"],
  ["Motion", "final velocity = initial velocity + (acceleration × time)", "v = u + at", "m s^{−1}"],
  ["Motion", "distance = (initial velocity × time) + ½ × acceleration × (time)²", "s = ut + ½at^{2}", "m"],
  ["Motion", "(final velocity)² = (initial velocity)² + 2 × acceleration × distance", "v^{2} = u^{2} + 2as", "m s^{−1}"],
  ["Motion", "distance = (final velocity + initial velocity) × time / 2", "s = (v + u)t/2", "m"],
  ["Momentum", "momentum = mass × velocity", "p = mv", "kg m s^{−1}"],
  ["Pressure", "pressure = force / area", "p = F/A", "Pa"],
  ["Work", "work = force × distance", "W = Fs", "J"],
  ["Kinetic energy", "kinetic energy = ½ × mass × (velocity)²", "E_{k} = ½mv^{2}", "J"],
  ["Gravitational field strength", "gravitational field strength = force / mass", "g = F/m", "N kg^{−1}"],
  ["Gravitational potential energy", "change in gravitational potential energy = mass × g × change in height", "\\Delta E_{p} = mg\\Delta h", "J"],
  ["Efficiency", "efficiency = useful energy out / total energy in × 100", "—", "%"],
  ["Power", "power = work done / time", "P = W/t", "W"],
  ["Current", "current = flow of charge / time", "I = \\Delta Q/t", "A"],
  ["Power", "power = voltage × current", "P = IV", "W"],
  ["Voltage", "voltage = current × resistance", "V = IR", "V"],
  ["Transformers", "primary voltage / secondary voltage = turns on primary coil / turns on secondary coil", "V_{p}/V_{s} = N_{p}/N_{s}", "—"],
  ["Wave speed", "wave speed = frequency × wavelength", "v = f\\lambda", "m s^{−1}"],
  ["Time period", "time period = 1 / frequency", "T = 1/f", "s"],
];

/* The integrated sciences sheet (guide p. 57) is the physics list without
 * work, pressure, efficiency and mechanical power — indices, because two rows
 * are called "Power". */
export const INTEGRATED_OMIT_ROWS = new Set([7, 8, 12, 13]);

/* ---------------------------------------------------------------- *
 * Metric multipliers and units — guide pp. 54–55
 * ---------------------------------------------------------------- */
export const PREFIXES = [
  ["tera", "T", "10^{12}"],
  ["giga", "G", "10^{9}"],
  ["mega", "M", "10^{6}"],
  ["kilo", "k", "10^{3}"],
  ["deci", "d", "10^{−1}"],
  ["centi", "c", "10^{−2}"],
  ["milli", "m", "10^{−3}"],
  ["micro", "µ", "10^{−6}"],
  ["nano", "n", "10^{−9}"],
  ["pico", "p", "10^{−12}"],
];

/* ---------------------------------------------------------------- *
 * Topic lists — guide pp. 50–52
 * ---------------------------------------------------------------- */
export const TOPICS = {
  chemistry: [
    ["Periodic table", ["metals and non-metals", "transition metals, noble gases, trends, periods, groups"]],
    ["IUPAC naming and classification", ["alkanes, alkenes, alcohols, carboxylic acids and esters", "structural formulas"]],
    ["The atmosphere", [
      "characteristics of gases",
      "atmospheric composition, testing and treatment",
      "extraction, emission and environmental implications",
    ]],
    ["Matter", [
      "states and properties of matter",
      "particle/kinetic theory, diffusion",
      "atomic structure [including isotopes]",
      "electron configuration and valency",
    ]],
    ["Pure and impure substances", [
      "types of mixtures [solutions, oils, alloys, emulsions]",
      "separation techniques, including: filtration, distillation [including crude oil], chromatography",
    ]],
    ["Bonding", [
      "structure and bonding, properties, chemical formulas",
      "chemical reactions and the conservation of mass",
      "balancing equations, the mole concept and chemical calculations",
      "reaction kinetics [rates, and factors affecting rates/collision theory]",
      "equilibria/reversible reactions",
      "energy changes in reactions, endo- and exothermicity",
      "combustion of fuels",
    ]],
    ["Types of chemical reaction", [
      "acids and bases, neutral solutions, acid/base reactions, pH and indicators",
      "formation of salts, uses of salts",
      "redox reactions, reactivity series",
      "extraction of metals, and corrosion, electrochemical cells",
    ]],
  ],
  physics: [
    ["Forces and energy", [
      "measurement in science",
      "states and properties of matter, kinetic theory, density",
      "forces and effects of forces",
      "forces and motion, speed, motion graphs, Newton’s laws",
      "pressure",
      "work and power, efficiency",
      "gravity and gravitational fields",
      "energy sources and resources, fuels and environmental impact",
      "energy transfer and transformation, conservation of energy",
    ]],
    ["Electromagnetism", [
      "magnetism, electric and magnetic fields",
      "static electricity",
      "electromagnetic forces and induction, AC and DC",
      "current, voltage, power, generation and transmission of electricity",
      "electric circuits",
    ]],
    ["Astrophysics", ["the solar system, planets and satellites, the Big Bang theory"]],
    ["Heat, light and sound", ["thermal physics", "heat transfer, condensation and evaporation"]],
    ["Waves", [
      "longitudinal and transverse waves, sound waves",
      "wave phenomena including reflection, refraction, diffraction",
      "wave equation",
      "electromagnetic spectrum, imaging and applications",
    ]],
    ["Atomic physics", [
      "atomic structure, particles, charges and masses",
      "radioactivity, decay and half-life, forms of radiation",
      "uses and dangers",
    ]],
  ],
  biology: [
    ["Cells", ["tissues, organs, systems, structure and function", "factors affecting human health", "physiology", "vaccination"]],
    ["Organisms", [
      "habitat, ecosystems, interdependency, unity and diversity in life forms",
      "energy transfer and cycles [including nutrient, carbon, nitrogen]",
      "classification",
    ]],
    ["Processes", ["photosynthesis, cell respiration, aerobic and anaerobic, word and chemical equations"]],
    ["Metabolism", [
      "nutrition, digestion, biochemistry and enzymes",
      "movement and transport, diffusion",
      "osmosis",
      "gas exchange",
      "circulation, transpiration and translocation",
      "homeostasis",
    ]],
    ["Evolution", [
      "life cycles, natural selection",
      "cell division, mitosis, meiosis",
      "reproduction",
      "biodiversity",
      "inheritance and variation, DNA and genetics",
    ]],
    ["Interactions with environment", ["tropism, senses, nervous system, receptors and hormones"]],
    ["Interactions between organisms", [
      "pathogens/parasites, predator/prey, food chains and webs",
      "competition, speciation and extinction",
    ]],
    ["Human interactions with environments", [
      "human influences, habitat change or destruction, pollution/conservation",
      "overexploitation, mitigation of adverse effects",
    ]],
    ["Biotechnology", [
      "genetic modification, cloning",
      "ethical implications, genome mapping and application, 3D tissue and organ printing",
    ]],
  ],
};

/* ---------------------------------------------------------------- *
 * Laboratory safety guidelines — guide pp. 28–30 (LSI, 40 suggestions)
 * ---------------------------------------------------------------- */
export const SAFETY_MINIMAL = [
  "Have a written health, safety and environmental affairs (HS&E) policy statement.",
  "Organize a departmental HS&E committee of employees, management, faculty, staff and students that will meet regularly to discuss HS&E issues.",
  "Develop an HS&E orientation for all new employees and students.",
  "Encourage employees and students to care about their health and safety and that of others.",
  "Involve every employee and student in some aspect of the safety programme and give each specific responsibilities.",
  "Provide incentives to employees and students for safety performance.",
  "Require all employees to read the appropriate safety manual. Require students to read the institution’s laboratory safety rules. Have both groups sign a statement that they have done so, understand the contents, and agree to follow the procedures and practices. Keep these statements on file in the department office.",
  "Conduct periodic, unannounced laboratory inspections to identify and correct hazardous conditions and unsafe practices. Involve students and employees in simulated health and safety inspections.",
  "Make learning how to be safe an integral and important part of science education, your work and your life.",
  "Schedule regular departmental safety meetings for all students and employees to discuss the results of inspections and aspects of laboratory safety.",
  "When conducting experiments with hazards or potential hazards, ask yourself these questions: What are the hazards? What are the worst possible things that could go wrong? How will I deal with them? What are the prudent practices, protective facilities and equipment necessary to minimize the risk of exposure to the hazards?",
  "Require that all accidents (incidents) be reported, evaluated by the departmental safety committee, and discussed at departmental safety meetings.",
  "Require every pre-lab/pre-experiment discussion to include consideration of the health and safety aspects.",
  "Don’t allow experiments to run unattended unless they are failsafe.",
  "Forbid working alone in any laboratory and working without the prior knowledge of a staff member.",
  "Extend the safety programme beyond the laboratory to the automobile and the home.",
  "Allow only minimum amounts of flammable liquids in each laboratory.",
  "Forbid smoking, eating and drinking in the laboratory.",
  "Do not allow food to be stored in chemical refrigerators.",
  "Develop plans and conduct drills for dealing with emergencies such as fire, explosion, poisoning, chemical spill or vapour release, electric shock, bleeding and personal contamination.",
  "Require good housekeeping practices in all work areas.",
];

export const SAFETY_MODERATE = [
  "Display the phone numbers of the fire department, police department and local ambulance either on or immediately next to every phone.",
  "Store acids and bases separately. Store fuels and oxidizers separately.",
  "Maintain a chemical inventory to avoid purchasing unnecessary quantities of chemicals.",
  "Use warning signs to designate particular hazards.",
  "Develop specific work practices for individual experiments, such as those that should be conducted only in a ventilated hood or involve particularly hazardous materials. Whenever possible, most hazardous experiments should be done in a hood.",
  "Allocate a portion of the departmental budget to safety.",
  "Require the use of appropriate eye protection at all times in laboratories and areas where chemicals are transported.",
  "Provide adequate supplies of personal protective equipment—safety glasses, goggles, face shields, gloves, lab coats and bench-top shields.",
  "Provide fire extinguishers, safety showers, eye wash fountains, first aid kits, fire blankets and fume hoods in each laboratory and test or check monthly.",
  "Provide guards on all vacuum pumps and secure all compressed gas cylinders.",
  "Provide an appropriate supply of first-aid equipment and instruction on its proper use.",
  "Provide fireproof cabinets for storage of flammable chemicals.",
  "Maintain a centrally located departmental safety library.",
  "Remove all electrical connections from inside chemical refrigerators and require magnetic closures.",
  "Require grounded plugs on all electrical equipment and install ground fault interrupters (GFIs), where appropriate.",
  "Label all chemicals to show the name of the material, the nature and degree of hazard, the appropriate precautions, and the name of the person responsible for the container.",
  "Develop a programme for dating stored chemicals and for recertifying or discarding them after predetermined maximum periods of storage.",
  "Develop a system for the legal, safe and ecologically acceptable disposal of chemical wastes.",
  "Provide secure, adequately spaced, well-ventilated storage of chemicals.",
];

/* ---------------------------------------------------------------- *
 * CLP pictogram meanings — Regulation (EC) No 1272/2008, Annex V
 * (Included because the guide directs schools to the UN/CLP symbols, p. 54.)
 * ---------------------------------------------------------------- */
export const CLP_MEANINGS = [
  ["explosive", "Explosive", "Unstable explosives, self-reactive substances and mixtures, organic peroxides.", "Explosives, self-reactives, organic peroxides."],
  ["flammable", "Flammable", "Flammable gases, aerosols, liquids and solids; pyrophoric liquids and solids; self-heating substances; substances that emit flammable gases on contact with water.", "Keep away from heat, sparks, open flames and hot surfaces."],
  ["oxidising", "Oxidising", "Oxidising gases, liquids and solids that may cause or intensify fire.", "Keep away from combustible materials; do not mix with fuels."],
  ["gas-under-pressure", "Gas under pressure", "Gases in containers under pressure: compressed, liquefied, dissolved or refrigerated.", "Store upright, secured and below the stated temperature."],
  ["corrosive", "Corrosive", "May be corrosive to metals; causes severe skin burns and eye damage.", "Wear gloves, eye and face protection; add acid to water, never water to acid."],
  ["acute-toxicity", "Acute toxicity", "Fatal, toxic or harmful if swallowed, in contact with skin or if inhaled.", "Wash hands thoroughly after handling; use only in a fume hood."],
  ["irritant", "Irritant / health hazard", "Irritation of skin, eyes and respiratory tract; skin sensitisation; may cause drowsiness or dizziness.", "Avoid breathing dust or vapour; wear eye protection."],
  ["serious-health-hazard", "Serious health hazard", "Respiratory sensitisation, germ cell mutagenicity, carcinogenicity, reproductive toxicity, target organ damage, aspiration hazard.", "Do not breathe dust, fumes or gas; use only in a fume hood."],
  ["environment", "Hazardous to the environment", "Hazardous to the aquatic environment (acute and chronic).", "Do not release into drains or the environment; dispose of as chemical waste."],
];

/* ---------------------------------------------------------------- *
 * Quotes — selected from the Contentions archive, credited to S. Abdul Hakim.
 * Only the secular lines are used; every one is verbatim from the archive.
 * ---------------------------------------------------------------- */
export const QUOTES = {
  physicsFormulas: [
    "Reverence is the opposite of reverie.",
    "The philosophers have only interpreted the world in various ways. The point, however, is not to be changed by it.",
  ],
  integrated: [
    "The East is content without form; the West is form without content.",
    "Choose your tie for its utility in cleaning your spectacles.",
  ],
  units: [
    "Most people would benefit greatly from learning a first language.",
    "How easy it is to forget how easy it is to forget!",
  ],
  chemistry: [
    "Woking teaches you not to be a Martian.",
    "To switch on a television is to acknowledge one’s own lack of refinement.",
  ],
  physics: [
    "Use silence to suffocate falsehood, not truth.",
    "Dress in that which you would not see dishonoured.",
  ],
  biology: [
    "Let not your experience of Rigour cause you to doubt Gentleness.",
    "To be resigned is not to resign.",
  ],
  clp: [
    "‘Blessing’ is a large word, but do not be slow to use it.",
    "Transcendence is merciful insofar as it is preparatory.",
  ],
  // DP mathematics — current guides
  dpSyllabus: [
    "Truth is stronger than faction.",
    "The voracious cannot be veracious.",
  ],
  dpBooklet: [
    "Formalism is an excuse.",
    "Only the guilt-edged makes us take stock.",
  ],
  // DP mathematics — 2027 curriculum
  dpTransition: [
    "We would change the world, did it not entertain us so.",
    "Life is vocation, not vacation.",
  ],
  dpIA: [
    "Compliance is no excuse for strictness.",
    "The worst arrogance is the one that yields a sort of humility.",
  ],
  dpChangesAA: [
    "The zealot is wrong, even when he is right.",
    "Some drink deeply at the Fountain of Life; others merely gargle.",
  ],
  dpChangesAI: [
    "There is justice, and there is just-us.",
    "What can modernity tell those who dislike shopping?",
  ],
  safety: [
    "It is not your heart that keeps you alive, it is watching it.",
    "Every bar is sinister, a stain on your escutcheon.",
  ],
};
