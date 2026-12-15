/** IBMC revision checklists, informed by the Cambridge 2029 syllabuses and MYP sciences guide. */
import fs from 'node:fs';
import { createDoc, finish, MARGIN, CONTENT_W, COLOR } from '../lib.mjs';
import { titleBlock, heading, para, note } from '../layout.mjs';
import { QUOTES } from '../content.mjs';

const DATA = {
  biology: {
    code: '0610', source: 'https://www.cambridgeinternational.org/Images/764324-2029-syllabus.pdf',
    topics: [
      '1  Characteristics and classification of living organisms', '2  Organisation of the organism',
      '3  Movement into and out of cells', '4  Biological molecules', '5  Enzymes',
      '6  Plant nutrition', '7  Human nutrition', '8  Transport in plants',
      '9  Transport in animals', '10  Diseases and immunity', '11  Gas exchange in humans',
      '12  Respiration', '13  Excretion in humans', '14  Coordination and response',
      '15  Drugs', '16  Reproduction', '17  Inheritance', '18  Variation and selection',
      '19  Organisms and their environment', '20  Human influences on ecosystems',
      '21  Biotechnology and genetic modification',
    ],
    links: [
      ['Cells, processes and metabolism', 'Start with Cambridge 2–14: cells, transport, enzymes, photosynthesis, respiration and body systems.'],
      ['Organisms, evolution and interactions', 'Use 1 and 16–20 for classification, reproduction, inheritance, selection, food webs and environmental change.'],
      ['Biotechnology', 'Use 21 for genetic modification; check the MYP guide separately for cloning, genome mapping, tissue and organ printing and their ethical implications.'],
    ],
    gap: 'The guide also names speciation and extinction and applications such as 3D tissue and organ printing. Check these separately rather than assuming your Cambridge book covers them at the required depth.',
  },
  chemistry: {
    code: '0620', source: 'https://www.cambridgeinternational.org/Images/764330-2029-syllabus.pdf',
    topics: [
      '1  States of matter', '2  Atoms, elements and compounds', '3  Stoichiometry',
      '4  Electrochemistry', '5  Chemical energetics', '6  Chemical reactions',
      '7  Acids, bases and salts', '8  The Periodic Table', '9  Metals',
      '10  Chemistry of the environment', '11  Organic chemistry',
      '12  Experimental techniques and chemical analysis',
    ],
    links: [
      ['Matter, bonding and the periodic table', 'Start with Cambridge 1–2 and 8: particles, atomic structure, bonding and periodic trends.'],
      ['Reactions and quantitative chemistry', 'Use 3–7 and 9 for calculations, electrochemistry, energetics, rates, acids, salts and metals.'],
      ['Atmosphere, organic chemistry and mixtures', 'Use 10–12 for environmental chemistry, carbon compounds, separation and analysis.'],
    ],
    gap: 'Check the MYP list for the breadth expected within mixtures (including oils, alloys and emulsions), organic nomenclature and environmental implications; chapter titles alone do not establish coverage or depth.',
  },
  physics: {
    code: '0625', source: 'https://www.cambridgeinternational.org/Images/764332-2029-syllabus.pdf',
    topics: [
      '1.1  Physical quantities and measurement', '1.2  Motion', '1.3  Mass and weight',
      '1.4  Density', '1.5  Forces', '1.6  Momentum', '1.7  Energy, work and power',
      '1.8  Pressure', '2.1  Kinetic particle model of matter',
      '2.2  Thermal properties and temperature', '2.3  Transfer of thermal energy',
      '3.1  General properties of waves', '3.2  Light', '3.3  Electromagnetic spectrum',
      '3.4  Sound', '4.1  Magnetism', '4.2  Electrical quantities', '4.3  Electric circuits',
      '4.4  Electrical safety', '4.5  Electromagnetic effects',
      '5  Nuclear physics', '6  Space physics',
    ],
    links: [
      ['Forces and energy', 'Start with Cambridge 1.1–1.8 for motion, forces, energy, density and pressure.'],
      ['Heat, waves and electromagnetism', 'Use 2–4 for thermal transfer, light, sound, waves, circuits, magnetism and electromagnetic effects.'],
      ['Atomic physics and astrophysics', 'Use 5–6 for radioactivity, the solar system and the universe.'],
    ],
    gap: 'Check the MYP guide and formula sheet for required equations, symbols and the range of applications. A Cambridge example or formula list does not establish what is provided on an MYP screen.',
  },
};

export function buildIgcseMypScience(subject, outPath) {
  const cfg = DATA[subject];
  const name = subject[0].toUpperCase() + subject.slice(1);
  const title = `Cambridge IGCSE ${name}: an MYP revision checklist`;
  const doc = createDoc({ title, subject: `MYP ${name} revision using Cambridge IGCSE ${cfg.code}`, quotes: QUOTES[subject] });
  doc.pipe(fs.createWriteStream(outPath));
  let y = titleBlock(doc, { kicker: 'IBMC · MYP SCIENCES · REVISION GUIDE', title,
    lead: `A finding guide to Cambridge IGCSE ${cfg.code} topics; use your book alongside the MYP sciences guide.`,
    meta: 'Cambridge 2029 syllabus · Core and Supplement · not an official IB or Cambridge resource' });
  y = note(doc, 'How to use this checklist', 'Tick topics you have reviewed in your textbook. Chapter names and page numbers vary by edition. Extended content includes Core and Supplement; check the syllabus for their separate requirements.', y, {size: 8.5});
  y = heading(doc, 'Cambridge topics to find in your book', y);
  for (const text of cfg.topics) {
    doc.lineWidth(0.7).strokeColor(COLOR.headRule).rect(MARGIN.left + 1, y + 3, 8, 8).stroke();
    doc.font('body').fontSize(9.2).fillColor(COLOR.text).text(text, MARGIN.left + 18, y, {width: CONTENT_W - 18, lineBreak: false});
    y += 17;
  }
  doc.addPage();
  y = titleBlock(doc, { kicker: 'IBMC · MYP SCIENCES · REVISION GUIDE', title: 'Make the revision work for MYP',
    lead: 'Use the Cambridge topics as a starting point, not as a one-to-one syllabus conversion.', meta: `${name} · Cambridge ${cfg.code} · MYP sciences` });
  y = heading(doc, 'Where to start', y);
  for (const [h, text] of cfg.links) {
    doc.font('bold').fontSize(10).fillColor(COLOR.text).text(h, MARGIN.left, y, {width:CONTENT_W});
    y = doc.y + 3;
    y = para(doc, text, y, {size: 9.3});
    y += 4;
  }
  y = note(doc, 'Check beyond the book', cfg.gap, y, {size: 9});
  y = heading(doc, 'Practise more than recall', y);
  y = para(doc, 'Use the MYP science topic list to check content. Then practise explaining science in unfamiliar contexts, designing and evaluating investigations, processing data and discussing the implications of science. These skills are not replaced by ticking chapters.', y, {size: 9.3});
  y = heading(doc, 'Sources and limits', y);
  y = para(doc, `Cambridge IGCSE ${name} ${cfg.code}, syllabus for examination in 2029, version 1; IB MYP Sciences guide, on-screen examination topic lists, pp. 50–52. The grouping above is IBMC guidance, not an official equivalence or a complete comparison.`, y, {size: 8.5});
  doc.font('body').fontSize(8).fillColor(COLOR.accent).text(cfg.source, MARGIN.left, y, {width:CONTENT_W, link: cfg.source});
  return finish(doc, outPath);
}
