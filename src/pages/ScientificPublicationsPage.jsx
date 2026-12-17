import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import Header from '../components/Header.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import logo from '../assets/images/Brand-LOGO.webp';
import './scientific-publications-page.css';

const TabbyChatWidget = lazy(() => import('../components/TabbyChatWidget.jsx'));

const HERO_HIGHLIGHTS = [
  ['3', 'Peer-Reviewed Papers'],
  ['100%', 'Open Access'],
  ['DOI Verified', 'Indexed Registry'],
  ['45 Days', 'Registered Human RCT Protocol'],
  ['CTRI Indexed', 'Clinical Registry India'],
];

const RESEARCH_AREAS = [
  {
    num: '01',
    kicker: 'Metabolic Signaling',
    title: 'Butyrate & Short-Chain Fatty Acids',
    body: 'Exploring the role of short-chain fatty acids, particularly butyrate, in microbial metabolism, intestinal function and host–microbiome interactions.',
  },
  {
    num: '02',
    kicker: 'Ecosystem Diversity',
    title: 'Gut Microbiome & Microbial Balance',
    body: 'Understanding the relationship between microbial diversity, beneficial bacteria and changes in the intestinal microbial ecosystem.',
  },
  {
    num: '03',
    kicker: 'Metabolite Biology',
    title: 'Postbiotic Research',
    body: 'Investigating microbial metabolites and postbiotic approaches as an area of emerging scientific interest in microbiome research.',
  },
  {
    num: '04',
    kicker: 'Pharmacokinetics',
    title: 'Targeted Delivery Technology',
    body: 'Exploring formulation and delivery strategies designed to support the targeted release of active ingredients within the digestive system.',
  },
];

const CATEGORIES = ['All Papers', 'IBS Case Series', 'Indian Diets & SCFA', 'Gut-Bladder Axis'];

const PAPERS = [
  {
    id: 'paper-01',
    category: 'IBS Case Series',
    badge: 'Paper 01 · IBS Case Series',
    title:
      'Clinical outcomes following adjunctive use of a microencapsulated glycerol tributyrate-containing intervention in patients with irritable bowel syndrome: A retrospective case series',
    authors: 'Dr. Naresh Kumar',
    journal: 'International Journal of Gastroenterology Research',
    doi: '10.33545/26646439.2026.v8.i2a.34',
    finding: '51.8% mean IBS-SSS reduction.',
    overview:
      'This retrospective single-centre case series evaluates five adults with clinically documented irritable bowel syndrome (two IBS-D, one IBS-C, two IBS-M) receiving adjunctive microencapsulated glycerol tributyrate (500 mg twice daily) for 12 weeks alongside continued background management. Mean IBS-SSS declined by 51.8% (158.4 points, from 305.4 at baseline to 147.0 at week 12), accompanied by reduced rescue-medication use and 94.0% mean adherence; given the small uncontrolled design, findings remain hypothesis-generating.',
    points: [
      [
        '51.8% Mean IBS-SSS Reduction',
        'Mean symptom severity declined from 305.4 at baseline to 251.4 (week 4), 196.4 (week 8), and 147.0 (week 12), with individual reductions of 140 to 174 points.',
      ],
      [
        'Broad Phenotype Coverage',
        'Improvements in abdominal pain, bloating, urgency, stool consistency (BSFS), and functional interference were observed across IBS-D, IBS-C, and IBS-M patients.',
      ],
      [
        'High Adherence & Reduced Rescue Use',
        'Mean capsule adherence reached 94.0% over 12 weeks, rescue-medication use declined in all five patients, and laboratory parameters remained stable.',
      ],
      [
        'Safety & Study Scope',
        'One patient experienced transient abdominal rumbling without discontinuation; because this was an uncontrolled retrospective series, results are descriptive rather than proof of efficacy.',
      ],
    ],
    links: [
      {
        label: 'Read Research Dossier →',
        href: '/scientific-publications/microencapsulated-glycerol-tributyrate-ibs-case-series',
        primary: true,
        internal: true,
      },
      {
        label: 'Original Publication ↗',
        href: 'https://www.gastroenterologyjournal.in/archives/2026/vol8issue2/PartA/8-2-5-639.pdf',
      },
      {
        label: 'DOI Record ↗',
        href: 'https://www.doi.org/10.33545/26646439.2026.v8.i2a.34',
      },
    ],
  },
  {
    id: 'paper-02',
    category: 'Indian Diets & SCFA',
    badge: 'Paper 02 · Indian Diets & SCFA',
    title:
      'The butyrate gap in Indian diets: fermentable substrate, colonic transit and fermentation capacity, and the missing Indian baseline — a narrative review and evidence-graded clinical framework',
    authors: 'Dr. V. Ariarasudhan, Jayavardhini S.',
    journal: 'International Journal of Drug Delivery Technology',
    doi: '10.25258/ijddt.16.85s.13',
    finding: null,
    overview:
      'This narrative review synthesises Indian data across the three determinants of colonic butyrate production — fermentable substrate, colonic transit, and fermentation capacity — and translates them into a three-tier evidence-graded framework for Indian clinicians. It highlights physiological differences from Western cohorts, explains why Western stool SCFA ranges cannot be applied directly, and identifies establishing an Indian SCFA reference dataset as the top research priority.',
    points: [
      [
        'Indian Dietary Fibre Gap',
        'Indian diets supply fibre at ~1.8% of total energy and 15–20 g/day against the 25–30 g/day recommendation, with fewer than 10–15% of adults meeting targets.',
      ],
      [
        'Distinct Colonic Physiology',
        'Mean total colonic transit in Indian adults is ~15.8 hours (roughly half Western 30–40 h norms) with ~311 g/day mean stool weight, complicating Western stool SCFA reference interpretation.',
      ],
      [
        'Tier-1 Evidence-Supported Foods',
        'Human data support pulses and legumes, whole grains replacing refined grains, resistant starch, and polyphenol-rich foods as evidence-based butyrogenic choices.',
      ],
      [
        'Missing Indian SCFA Baseline',
        'No population-representative Indian faecal or plasma SCFA reference dataset was identified; paired transit and SCFA baseline studies are urgently needed.',
      ],
    ],
    links: [
      {
        label: 'Read Research Dossier →',
        href: '/scientific-publications/butyrate-gap-indian-diets-narrative-review',
        primary: true,
        internal: true,
      },
      {
        label: 'Original Publication ↗',
        href: 'https://impactfactor.org/PDF/IJDDT/16/IJDDT,Vol16,Issue85s,Article13.pdf',
      },
    ],
  },
  {
    id: 'paper-03',
    category: 'Gut-Bladder Axis',
    badge: 'Paper 03 · Gut-Bladder Axis',
    title:
      'Postbiotic Strategies and the Gut-Bladder Axis in Recurrent Urinary Tract Infection: The Butyrate-Oxygen Hypothesis, Epithelial Hypoxia and the Intestinal Uropathogen Reservoir',
    authors: 'Dr. V. Ariarasudhan, Jayavardhini S.',
    journal: 'East African Scholars Journal of Medicine and Surgery',
    doi: '10.36349/easjms.2026.v08i09.001',
    finding: null,
    overview:
      'This article advances the butyrate-oxygen hypothesis for recurrent urinary tract infection (rUTI): depletion of butyrate-producing Clostridia impairs colonocyte PPAR-gamma and HIF signalling, increases luminal oxygen and nitrate, and permits aerobic expansion of the intestinal uropathogenic E. coli reservoir. It details the self-perpetuating antibiotic loop, defines four falsifiable predictions, and outlines the randomised trial needed to test distal colonic butyrate delivery.',
    points: [
      [
        'The Butyrate-Oxygen Mechanism',
        'Depletion of butyrate-producing Clostridia reduces colonocyte PPAR-gamma and HIF signalling, raising luminal oxygen and nitrate to fuel aerobic Enterobacteriaceae expansion.',
      ],
      [
        'Antibiotics Close the Loop',
        'Antimicrobial therapy depletes Gram-positive butyrate producers for months while triggering post-treatment gut E. coli blooms within 7–14 days.',
      ],
      [
        'Population-Scale Evidence',
        'Across 10,699 participants in two cohorts, higher butyrate-producer abundance independently predicted lower infectious hospitalisation risk (HR 0.75 and 0.86 per 10% increase).',
      ],
      [
        'Translational & Trial Framework',
        'Distinguishes tributyrin (butyrate precursor) from ISAPP-defined postbiotics and outlines a randomised trial tracking metagenomic butyryl-CoA transferase and plasma SCFAs.',
      ],
    ],
    links: [
      {
        label: 'Read Research Dossier →',
        href: '/scientific-publications/postbiotic-strategies-gut-bladder-axis-ruti',
        primary: true,
        internal: true,
      },
      {
        label: 'Original Publication ↗',
        href: 'https://www.easpublisher.com/article/articleID=5734',
      },
      {
        label: 'DOI Record ↗',
        href: 'https://doi.org/10.36349/easjms.2026.v08i09.001',
      },
    ],
  },
];

const JOURNAL_ARCHIVE = [
  {
    journal: 'Scholars Academic Journal of Biosciences',
    date: 'October 2026',
    title: 'Postbiotic Strategies after Antibiotic Exposure in Recurrent Urinary Tract Infection',
    body: 'Examines the Antibiotic Paradox in recurrent UTIs, detailing how repeated antimicrobial courses deplete butyrate-producing gut anaerobes and compromise colonization resistance—and how targeted tributyrate delivery may restore mucosal homeostasis.',
    href: 'https://saspublishers.com/article/24991/',
  },
  {
    journal: 'Scholars Academic Journal of Pharmacy',
    date: 'October 2026',
    title: 'Postbiotic Strategies for the Prevention of Polycystic Ovary Syndrome in Adolescence',
    body: 'Explores how gut dysbiosis, intestinal permeability, and diminished short-chain fatty acid production contribute to adolescent PCOS through metabolic endotoxemia and insulin resistance, highlighting colon-targeted butyrate delivery.',
    href: 'https://saspublishers.com/article/24992/',
  },
  {
    journal: 'Scholars Journal of Applied Medical Sciences',
    date: 'October 2026',
    title: 'Butyrate, Postbiotic Strategies and the Indian Polycystic Ovary Syndrome Phenotype',
    body: 'Introduces the Capacity-Substrate Mismatch Hypothesis to explain how refined dietary shifts and low fermentable fibre suppress endogenous butyrate synthesis in the thin-fat Indian PCOS phenotype.',
    href: 'https://saspublishers.com/article/24993/',
  },
  {
    journal: 'International Journal of Gastroenterology Research',
    date: 'October 2026',
    title:
      'Clinical outcomes following adjunctive use of a microencapsulated glycerol tributyrate-containing intervention in patients with irritable bowel syndrome: A retrospective case series',
    body: 'Evaluates five adults across IBS-D, IBS-C, and IBS-M phenotypes receiving 500 mg microencapsulated glycerol tributyrate twice daily for 12 weeks, reporting a 51.8% mean IBS-SSS reduction and decreased rescue-medication use.',
    href: 'https://www.gastroenterologyjournal.in/archives/2026/vol8issue2/PartA/8-2-5-639.pdf',
  },
  {
    journal: 'International Journal of Gastroenterology Research',
    date: 'October 2026',
    title:
      'Clinical outcomes following adjunctive use of a microencapsulated glycerol tributyrate-containing intervention in patients with irritable bowel syndrome (Indexed Record)',
    body: 'Indexed Embase journal record (Vol. 8, Issue 2, pp. 26–31; DOI: 10.33545/26646439.2026.v8.i2a.34) documenting symptom trajectories, Bristol Stool Form Scale shifts, and 94.0% mean capsule adherence.',
    href: null,
  },
];

const ADDITIONAL_TOPICS = [
  'Postbiotic Strategies after Antibiotic Exposure in Recurrent Urinary Tract Infection.',
  'Postbiotic Strategies for the Prevention of Polycystic Ovary Syndrome in Adolescence.',
  'Butyrate, Postbiotic Strategies and the Indian Polycystic Ovary Syndrome Phenotype.',
];

const CORE_INQUIRY = [
  'Microbial diversity and ecosystem balance.',
  'Butyrate production and SCFA metabolism.',
  'Microbiome recovery after antibiotics.',
  'Targeted ingredient delivery and lipid matrices.',
  'Gut-brain and gut-endocrine physiological axes.',
];

export default function ScientificPublicationsPage() {
  const [activeCategory, setActiveCategory] = useState('All Papers');

  useEffect(() => {
    document.title = 'Scientific Publications | Third Biome';
  }, []);

  const visiblePapers = useMemo(() => {
    if (activeCategory === 'All Papers') return PAPERS;
    return PAPERS.filter((p) => p.category === activeCategory);
  }, [activeCategory]);

  return (
    <div className="pub-page" id="publications-top">
      <Header />

      <main className="pub-main">
        {/* Section 01 – Hero Section */}
        <section className="pub-hero" aria-labelledby="pub-hero-title">
          <div className="pub-shell">
            <div className="pub-hero-copy">
              <span className="pub-eyebrow">01 / Scientific Publications</span>
              <h1 id="pub-hero-title">
                Advancing Microbiome Science Through <span>Peer-Reviewed Research.</span>
              </h1>
              <p className="pub-hero-desc">
                Exploring Third Biome’s research focus on gut microorganisms, microbial metabolites,
                butyrate and human health—grounded in open-access literature and registered clinical
                validation.
              </p>
            </div>

            <div className="pub-highlights-grid" aria-label="Publication highlights">
              {HERO_HIGHLIGHTS.map(([val, label]) => (
                <div className="pub-highlight-card" key={label}>
                  <strong>{val}</strong>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 02 – Our Research */}
        <section className="pub-section" aria-labelledby="pub-research-title">
          <div className="pub-shell">
            <div className="pub-section-head">
              <span className="pub-eyebrow">02 / Our Research</span>
              <h2 id="pub-research-title">Exploring the Science Behind the Microbiome.</h2>
            </div>

            <div className="pub-areas-grid">
              {RESEARCH_AREAS.map((area) => (
                <article className="pub-area-card" key={area.num}>
                  <span className="pub-area-kicker">
                    {area.num} · {area.kicker}
                  </span>
                  <h3>{area.title}</h3>
                  <p>{area.body}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Section 03 – Published Research */}
        <section className="pub-section" aria-labelledby="pub-papers-title">
          <div className="pub-shell">
            <div className="pub-section-head">
              <span className="pub-eyebrow">03 / Published Research</span>
              <h2 id="pub-papers-title">Scientific Literature & Publications.</h2>
              <p>
                Explore published scientific literature examining the relationship between butyrate,
                postbiotic strategies, gut microbiome composition, and human health.
              </p>
            </div>

            <div className="pub-filter-bar" role="tablist" aria-label="Research categories">
              {CATEGORIES.map((cat) => (
                <button
                  type="button"
                  role="tab"
                  key={cat}
                  aria-selected={activeCategory === cat}
                  className={`pub-filter-btn${activeCategory === cat ? ' is-active' : ''}`}
                  onClick={() => setActiveCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="pub-papers-stack">
              {visiblePapers.map((paper) => (
                <article className="pub-paper-card" key={paper.id}>
                  <div className="pub-paper-meta-top">
                    <span className="pub-paper-badge">{paper.badge}</span>
                    <span className="pub-paper-doi">DOI: {paper.doi}</span>
                  </div>

                  <h3>{paper.title}</h3>

                  <div className="pub-paper-details">
                    <span>
                      <strong>Authors:</strong> {paper.authors}
                    </span>
                    <span>
                      <strong>Journal:</strong> {paper.journal}
                    </span>
                    {paper.finding && (
                      <span>
                        <strong>Key reported finding:</strong> {paper.finding}
                      </span>
                    )}
                  </div>

                  <div className="pub-paper-overview-label">Research Overview</div>
                  <p className="pub-paper-overview">{paper.overview}</p>

                  <div className="pub-paper-points">
                    {paper.points.map(([head, text]) => (
                      <div className="pub-paper-point" key={head}>
                        <strong>✓ {head}</strong>
                        <span>{text}</span>
                      </div>
                    ))}
                  </div>

                  {paper.links.length > 0 && (
                    <div className="pub-paper-links">
                      {paper.links.map((lnk) => (
                        <a
                          key={lnk.label}
                          href={lnk.href}
                          target={lnk.internal ? undefined : '_blank'}
                          rel={lnk.internal ? undefined : 'noopener noreferrer'}
                          className={`pub-link-pill${lnk.primary ? ' is-primary' : ''}`}
                        >
                          {lnk.label}
                        </a>
                      ))}
                    </div>
                  )}
                </article>
              ))}
            </div>

            <h3 className="pub-archive-heading">Published Journal Records & Archive</h3>
            <div className="pub-archive-grid">
              {JOURNAL_ARCHIVE.map((item) => (
                <article className="pub-archive-card" key={item.title}>
                  <div className="pub-archive-meta">
                    <span>{item.journal}</span>
                    <span>{item.date}</span>
                  </div>
                  <h4>{item.title}</h4>
                  <p>{item.body}</p>
                  {item.href && (
                    <a href={item.href} target="_blank" rel="noopener noreferrer">
                      Read more →
                    </a>
                  )}
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Section 04 – Additional Research Listings */}
        <section className="pub-section" aria-labelledby="pub-additional-title">
          <div className="pub-shell">
            <div className="pub-section-head">
              <span className="pub-eyebrow">04 / Additional Research Listings</span>
              <h2 id="pub-additional-title">Additional Displayed Research Topics</h2>
            </div>

            <div className="pub-topics-list">
              {ADDITIONAL_TOPICS.map((topic) => (
                <div className="pub-topic-card" key={topic}>
                  {topic}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Section 05 – Scientific Integrity & Transparency */}
        <section className="pub-section" aria-labelledby="pub-integrity-title">
          <div className="pub-shell">
            <div className="pub-section-head">
              <span className="pub-eyebrow">05 / Scientific Integrity & Transparency</span>
              <h2 id="pub-integrity-title">Clinical Research & Scientific Evidence.</h2>
              <p>
                Scientific research provides an evolving understanding of the relationship between
                the gut microbiome, microbial metabolites, and human health. To maintain the highest
                standard of scientific integrity, Third Biome distinguishes between published
                literature reviews and original human clinical trial endpoints.
              </p>
            </div>

            <div className="pub-integrity-grid">
              <article className="pub-integrity-card">
                <span className="pub-integrity-tag">
                  1. Published Scientific Literature
                </span>
                <h3>Peer-reviewed review articles and academic research.</h3>
                <p>
                  Comprehensive academic syntheses published in scientific journals analyzing
                  microbial pathways, antibiotic recovery paradigms, and population-specific
                  phenotypes.
                </p>
                <ul>
                  <li>Literature analysis across hundreds of cited microbiological studies.</li>
                  <li>
                    Theoretical frameworks including the Capacity-Substrate Mismatch Hypothesis.
                  </li>
                  <li>Publicly accessible via independent publisher DOI registries.</li>
                </ul>
              </article>

              <article className="pub-integrity-card is-trial">
                <span className="pub-integrity-tag">2. Original Clinical Trial</span>
                <h3>CTRI-registered human trial.</h3>
                <p>
                  Our 45-day randomised, double-blind clinical trial evaluating the daily GTB™
                  protocol. Registered with the Clinical Trials Registry - India.
                </p>
                <ul>
                  <li>Trial Registration: CTRI/2025/09/094597</li>
                  <li>Primary Biomarker: +74% Stool Butyrate increase in GTB arm.</li>
                  <li>
                    Endpoints: Statistically significant improvement in digestive, energy, and sleep
                    domains.
                  </li>
                </ul>
                <div className="pub-paper-links">
                  <a href="/evidence" className="pub-link-pill is-primary">
                    View Clinical Trial Dossier →
                  </a>
                </div>
                <span className="pub-trial-ref">
                  Clinical trial reference: CTRI/2025/09/094597.
                </span>
              </article>
            </div>

            <div className="pub-inquiry-sub">
              <h3 className="pub-inquiry-sub-title">
                Core Areas of Scientific Inquiry — Key Research Pillars
              </h3>
              <div className="pub-inquiry-grid">
                {CORE_INQUIRY.map((item) => (
                  <div className="pub-inquiry-pill" key={item}>
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Section 06 – Scientific Disclaimer / Discover More */}
        <section className="pub-section" aria-labelledby="pub-discover-title">
          <div className="pub-shell">
            <div className="pub-section-head">
              <span className="pub-eyebrow">06 / Discover More</span>
              <h2 id="pub-discover-title">Discover More About the Microbiome.</h2>
              <p>
                Explore how rigorous microbiome science informs our approach to targeted gut health
                and human vitality.
              </p>
            </div>

            <div className="pub-discover-grid">
              <a href="/science#postbiotic-science" className="pub-discover-card">
                <h3>Microbiome Science</h3>
                <p>
                  Understand the microbial ecosystem and its fundamental relationship with human
                  physiology.
                </p>
                <span>Explore Science →</span>
              </a>
              <a href="/science#how-it-works" className="pub-discover-card">
                <h3>Our Technology</h3>
                <p>
                  Discover our precision approach to microencapsulation and 100% targeted colonic
                  release.
                </p>
                <span>How It Works →</span>
              </a>
              <a href="/science#study-summary" className="pub-discover-card">
                <h3>Scientific Approach</h3>
                <p>
                  Explore the scientific principles, physiological evidence, and clinical stewardship
                  guiding Third Biome.
                </p>
                <span>Our Approach →</span>
              </a>
            </div>

            <div className="pub-explore-banner">
              <div>
                <h3>Explore Third Biome</h3>
                <p>
                  Discover how microbiome science informs our flagship formulation, Biome Balance.
                </p>
              </div>
              <a href="/products/biome-balance" className="pub-link-pill is-primary">
                Shop Biome Balance →
              </a>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />

      <Suspense fallback={null}>
        <TabbyChatWidget />
      </Suspense>
    </div>
  );
}
