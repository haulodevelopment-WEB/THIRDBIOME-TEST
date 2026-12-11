// Reviewed against thirdbiome.com on 2026-12-08, including its public chatbot,
// /evidence, /about, /t3b-club and /scientific-publications.
// The site's chatbot says 2 capsules; club content says 1. Do not choose a dose
// until the product label is confirmed. Preserve the no-placebo study limitation.
const link = (label, path) => `[${label}](https://thirdbiome.com${path})`;
const papers = '/scientific-publications';

export const PRESET_QA = [
  {
    q: 'Is it clinically proven?',
    a: `Third Biome reports a 74% rise in stool butyrate from baseline in the GTB™ group of its 45-day registered trial. There was no placebo group, so this is not a placebo-controlled benefit or a guarantee of results. ${link('Read the evidence', '/evidence')}.`,
    terms: ['clinical', 'clinically', 'proven', 'trial', 'trials', 'evidence', 'rct', 'ctri', 'study', 'tested'],
  },
  {
    q: 'What is a postbiotic?',
    a: `Third Biome uses “postbiotic” to describe beneficial microbial compounds such as butyrate. Its GTB™ formulation supplies a butyrate precursor without adding live bacteria. ${link('Explore the science', '/science')}.`,
    terms: ['postbiotic', 'postbiotics', 'prebiotic', 'prebiotics', 'probiotic', 'probiotics', 'butyrate', 'gtb'],
  },
  {
    q: 'Our Scientific Papers',
    a: `The publication library covers antibiotic exposure, PCOS and metabolic health, and the Indian gut phenotype. ${link('Browse Scientific Publications', papers)} for abstracts and research references.`,
    terms: ['papers', 'paper', 'publications', 'publication', 'research', 'scientific', 'doi', 'abstract', 'journal'],
  },
  {
    q: 'Antibiotic recovery?',
    a: `Third Biome discusses postbiotic support after antibiotic-related microbiome disruption. This does not establish that Biome Balance prevents infections or replaces prescribed treatment. Ask your clinician about using it alongside your medicines. ${link('Read the antibiotic-exposure paper', `${papers}/postbiotic-strategies-antibiotic-exposure`)}.`,
    terms: ['antibiotic', 'antibiotics', 'infection', 'amoxicillin', 'azithromycin', 'recovery'],
  },
  {
    q: 'PCOS & metabolic health?',
    a: `Third Biome’s research discusses gut-barrier function, inflammation and metabolic signalling in PCOS. This is not proof that the supplement treats PCOS or insulin resistance. ${link('Read the PCOS paper', `${papers}/postbiotic-strategies-pcos-adolescence`)} and discuss individual care with your clinician.`,
    terms: ['pcos', 'pcod', 'metabolic', 'insulin', 'hormonal', 'hormones', 'hormone'],
  },
  {
    q: 'Why for the Indian gut?',
    a: `Third Biome describes a doctor-developed Indian formulation focused on butyrate delivery, with diet, stress and antibiotic exposure as part of its rationale. ${link('Read the brand story', '/about')}.`,
    terms: ['indian', 'india', 'dietary habits'],
  },
  {
    q: 'Do I need to refrigerate it?',
    a: 'The website describes Biome Balance as shelf-stable without refrigeration. Follow the storage instructions printed on your pack.',
    terms: ['refrigerate', 'refrigeration', 'fridge', 'storage', 'store', 'temperature', 'heat', 'travel'],
  },
  {
    q: 'When is the best time to take it?',
    a: `The website suggests morning use with breakfast or water. Its pages disagree on capsule count, so follow your pack’s directions or confirm with ${link('Third Biome support', '/contact')} before choosing a daily dose.`,
    terms: ['when to take', 'best time', 'morning', 'night', 'breakfast', 'dosage', 'dose', 'capsule', 'capsules', 'how many', 'how to take'],
  },
  {
    q: 'How soon do I feel a difference?',
    a: 'The website describes initial digestive changes around 7–14 days and longer-term changes over several weeks. These are not guaranteed timelines; individual responses vary.',
    terms: ['how soon', 'how long', 'difference', 'results', 'notice', 'weeks', 'days', 'start working'],
  },
  {
    q: 'Does stomach acid destroy it?',
    a: `Third Biome describes microencapsulation that protects GTB™ through the upper digestive tract for intestinal delivery. It is a delivery mechanism, not a guarantee of symptom relief. ${link('Learn about delivery', '/science#mechanism')}.`,
    terms: ['stomach acid', 'acid', 'destroy', 'enteric', 'microencapsulation', 'delivery'],
  },
  {
    q: 'Is it safe for daily long-term use?',
    a: `Third Biome presents Biome Balance as a daily supplement. That does not establish safety for every person or indefinite use. Follow the pack label; ask your clinician if pregnant, breastfeeding, taking medicines or managing a condition. ${link('Contact the team', '/contact')}.`,
    terms: ['safe', 'safety', 'daily', 'long term', 'pregnant', 'pregnancy', 'breastfeeding', 'nursing', 'medicines', 'medication', 'side effects'],
  },
  {
    q: 'Will it cause gas or bloating?',
    a: 'The website explains that GTB™ delivers a butyrate precursor without relying on fermentation by added live bacteria. That does not guarantee freedom from gas, bloating or other side effects. Seek medical advice for persistent or worsening symptoms.',
    terms: ['gas', 'bloating', 'bloat', 'flatulence', 'fermentation'],
  },
  {
    q: 'How does it help brain & energy?',
    a: `Third Biome discusses butyrate as fuel for colon cells and its role in gut–brain signalling. Mechanism research does not guarantee improvements in mood, focus or energy. ${link('Explore the research', '/science')}.`,
    terms: ['brain', 'energy', 'mood', 'focus', 'serotonin'],
  },
  {
    q: 'Is it vegan & gluten-free?',
    a: 'Third Biome lists the product as vegan, gluten-free, dairy-free and non-GMO, with plant-based capsule shells. Check your pack’s ingredient and allergen information if you have an allergy.',
    terms: ['vegan', 'vegetarian', 'gluten', 'dairy', 'allergen', 'allergy', 'gmo'],
  },
];

export const WELCOME_MESSAGE = 'Hi! I’m Tabby. I can help you explore Biome Balance, how GTB™ works, and the research shared by Third Biome. Choose a question below or ask me about the product.';

export function getSmartReply(input) {
  const text = input.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim();
  const exact = PRESET_QA.find(item => item.q.toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim() === text);
  if (exact) return exact.a;
  const hasTerm = term => ` ${text} `.includes(` ${term} `);
  // Specific concerns take precedence over generic product words.
  const priority = [10, 3, 4, 13, 7, 8, 6, 9, 12, 11, 5, 2, 0, 1];
  const match = priority.map(index => PRESET_QA[index]).find(item => item.terms.some(hasTerm));
  if (match) return match.a;
  if (['price', 'buy', 'order', 'shop', 'cost', 'purchase'].some(hasTerm)) {
    return `See ${link('Biome Balance', '/products/biome-balance')} for current packs, prices and ordering details.`;
  }
  if (/^(hi|hello|hey|namaste)\b/.test(text)) return WELCOME_MESSAGE;
  return `I don’t have a verified answer to that in my Third Biome information. Try a topic below or ${link('contact Third Biome', '/contact')} for help.`;
}
