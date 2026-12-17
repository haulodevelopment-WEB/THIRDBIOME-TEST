import { lazy, Suspense, useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import logo from '../assets/images/Brand-LOGO.webp';
import './publication-dossier.css';

const TabbyChatWidget = lazy(() => import('../components/TabbyChatWidget.jsx'));

const BIBLIOGRAPHIC_ROWS = [
  ['Authors', 'Dr. V. Ariarasudhan, Jayavardhini S.'],
  ['Journal', 'International Journal of Drug Delivery Technology'],
  ['Publisher', 'IJDDT'],
  ['Publication Year', '2026'],
  ['Volume', '16'],
  ['Issue', '85s'],
  ['Pages', '141–162'],
  ['Article Type', 'Review Article'],
];

const ABSTRACT_SECTIONS = [
  {
    heading: 'Background & Objective',
    text: 'Butyrate is the principal energy substrate of the colonocyte and the most extensively characterised mediator linking dietary fibre to host physiology. Clinical interest in "butyrogenic" diets is rising rapidly in India, yet the evidence base underpinning dietary recommendations has been generated almost entirely in Western populations whose diets, gut microbiota and colonic physiology differ materially from Indian populations. Objective: To synthesise what is currently known about the three determinants of colonic butyrate production in Indian adults — substrate, transit, and fermentation capacity — to identify where population-specific data are absent, and to translate the resulting evidence into a graded framework that Indian nutritionists and physicians can apply.',
  },
  {
    heading: 'Methods',
    text: 'Narrative review with a documented literature search strategy. Recommendations were assigned to one of three evidence tiers: supported by human data; mechanistically plausible but without adequate human data; and commonly asserted but not currently supportable.',
  },
  {
    heading: 'Key Findings',
    text: 'Indian diets supply fibre at approximately 1.8% of total energy and 15–20 g/day against a 25–30 g/day recommendation. Indian colonic transit is approximately half Western duration; faster transit may reduce epithelial absorption time, which would mean that higher faecal butyrate does not necessarily indicate greater epithelial delivery — a hypothesis that requires direct testing. No Indian SCFA reference dataset exists. Evidence supports pulses, whole grains, resistant starch and polyphenol-rich foods but not millets as a butyrogenic category, grain substitution alone, or stool SCFA interpretation against Western reference intervals.',
  },
  {
    heading: 'Conclusions',
    text: 'Butyrogenic dietary advice for Indian patients can be given with confidence for pulses, whole grains, resistant starch and polyphenol-rich foods. Millet recommendations, grain substitution alone, and Western-reference stool SCFA interpretation are not evidence-supported. Evidence on oral butyrate delivery, including tributyrin and microencapsulated preparations, remains limited, particularly in Indian populations. Establishing an Indian SCFA reference dataset is the highest-priority research need.',
  },
];

const TAKEAWAYS = [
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
];

const APA_CITATION =
  'V. Ariarasudhan and Jayavardhini S. (2026). The butyrate gap in Indian diets: fermentable substrate, colonic transit and fermentation capacity, and the missing Indian baseline — a narrative review and evidence-graded clinical framework. International Journal of Drug Delivery Technology, 16(85s), 141–162. DOI: 10.25258/ijddt.16.85s.13.';

const BIBTEX_CITATION = `@article{ariarasudhan2026butyrate_gap,
  author = {Ariarasudhan, V. and Jayavardhini, S.},
  title = {The butyrate gap in Indian diets: fermentable substrate, colonic transit and fermentation capacity, and the missing Indian baseline -- a narrative review and evidence-graded clinical framework},
  journal = {International Journal of Drug Delivery Technology},
  year = {2026},
  volume = {16},
  number = {85s},
  pages = {141--162},
  doi = {10.25258/ijddt.16.85s.13}
}`;

export default function Paper2ButyrateGapIndianDietsPage() {
  const [copiedType, setCopiedType] = useState(null);

  useEffect(() => {
    document.title = 'Paper 02: Butyrate Gap in Indian Diets | Third Biome Scientific Publications';
  }, []);

  const handleCopy = async (text, type) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedType(type);
      setTimeout(() => setCopiedType(null), 2200);
    } catch {
      setCopiedType(null);
    }
  };

  return (
    <div className="dos-page" id="paper-top">
      <Header />

      <main className="dos-main">
        <section className="dos-hero">
          <div className="dos-shell">
            <a href="/scientific-publications" className="dos-back-link">
              ← Back to All Scientific Publications
            </a>

            <div className="dos-badges">
              <span className="dos-badge">PAPER 02</span>
              <span className="dos-badge">Review Article</span>
              <span className="dos-badge is-green">Peer-Reviewed</span>
              <span className="dos-badge is-green">Open Access</span>
              <span className="dos-badge">DOI</span>
            </div>

            <h1>
              The butyrate gap in Indian diets: fermentable substrate, colonic transit and
              fermentation capacity, and the missing Indian baseline — a narrative review and
              evidence-graded clinical framework
            </h1>
            <p className="dos-subtitle">
              Evidence-Graded Clinical Framework for Indian Nutrition, Colonic Physiology &amp; SCFA
              Testing
            </p>

            <div className="dos-meta-row">
              <span>
                <strong>Authors:</strong> Dr. V. Ariarasudhan, Jayavardhini S.
              </span>
              <span>
                <strong>Published online:</strong> 2026
              </span>
              <span>
                <strong>Category:</strong> Indian Diets, Colonic Transit &amp; Butyrate Gap
              </span>
            </div>
          </div>
        </section>

        {/* Bibliographic Record & DOI */}
        <section className="dos-section">
          <div className="dos-shell">
            <div className="dos-bib-grid">
              <div className="dos-card">
                <span className="dos-eyebrow">Bibliographic Record</span>
                <h2>Publication Information</h2>
                <table className="dos-bib-table">
                  <tbody>
                    {BIBLIOGRAPHIC_ROWS.map(([detail, info]) => (
                      <tr key={detail}>
                        <th>{detail}</th>
                        <td>{info}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="dos-card dos-doi-box">
                <span className="dos-eyebrow">Permanent Record</span>
                <h2>Digital Object Identifier (DOI)</h2>
                <code className="dos-doi-code">10.25258/ijddt.16.85s.13</code>
                <p className="dos-doi-note">
                  Official publication identifier registered with CrossRef. Identified as a
                  peer-reviewed review article in International Journal of Drug Delivery
                  Technology. Distinct from Third Biome’s registered clinical trial endpoints.
                </p>
                <div className="dos-btn-stack">
                  <a
                    href="https://doi.org/10.25258/ijddt.16.85s.13"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dos-btn is-primary"
                  >
                    Open Official DOI Record ↗
                  </a>
                  <a
                    href="https://impactfactor.org/PDF/IJDDT/16/IJDDT,Vol16,Issue85s,Article13.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dos-btn"
                  >
                    Original Publication (PDF) ↗
                  </a>
                  <a
                    href="https://saspublishers.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dos-btn"
                  >
                    Read on IJDDT ↗
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Official Abstract */}
        <section className="dos-section">
          <div className="dos-shell">
            <span className="dos-eyebrow">Journal Document</span>
            <h2>Official Abstract</h2>
            <p className="dos-subtitle" style={{ marginBottom: 20 }}>
              Published in International Journal of Drug Delivery Technology
            </p>
            <div className="dos-abstract-grid">
              {ABSTRACT_SECTIONS.map((sec) => (
                <article className="dos-abstract-block" key={sec.heading}>
                  <h3>{sec.heading}</h3>
                  <p>{sec.text}</p>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Scientific Synthesis */}
        <section className="dos-section">
          <div className="dos-shell">
            <div className="dos-card">
              <span className="dos-eyebrow">Scientific Synthesis</span>
              <h2>Research Overview &amp; Clinical Context</h2>
              <p className="dos-synthesis-lead">
                Third Biome research summary translating peer-reviewed literature findings into
                physiological mechanisms. This narrative review synthesises Indian data across the
                three determinants of colonic butyrate production — fermentable substrate, colonic
                transit, and fermentation capacity — and translates them into a three-tier
                evidence-graded framework for Indian clinicians. It highlights physiological
                differences from Western cohorts, explains why Western stool SCFA ranges cannot be
                applied directly, and identifies establishing an Indian SCFA reference dataset as
                the top research priority.
              </p>

              <div className="dos-takeaways-grid">
                {TAKEAWAYS.map(([title, body]) => (
                  <div className="dos-takeaway-card" key={title}>
                    <strong>✓ {title}</strong>
                    <p>{body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Academic Reference */}
        <section className="dos-section">
          <div className="dos-shell">
            <div className="dos-citation-box">
              <span className="dos-eyebrow">Academic Reference</span>
              <h2>Publication Reference</h2>
              <p className="dos-doi-note">
                Use the standard citation below when referencing this research in academic or
                clinical literature.
              </p>
              <div className="dos-citation-text">{APA_CITATION}</div>
              <div className="dos-btn-row">
                <button
                  type="button"
                  className="dos-btn"
                  onClick={() => handleCopy(APA_CITATION, 'apa')}
                >
                  {copiedType === 'apa' ? 'Copied APA Reference ✓' : 'Copy APA Reference'}
                </button>
                <button
                  type="button"
                  className="dos-btn"
                  onClick={() => handleCopy(BIBTEX_CITATION, 'bibtex')}
                >
                  {copiedType === 'bibtex' ? 'Copied BibTeX Code ✓' : 'Copy BibTeX Code'}
                </button>
                <a
                  href="https://impactfactor.org/PDF/IJDDT/16/IJDDT,Vol16,Issue85s,Article13.pdf"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="dos-btn is-primary"
                >
                  Read Original Research Paper →
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* Explore Related Research & Connected Science */}
        <section className="dos-section">
          <div className="dos-shell">
            <span className="dos-eyebrow">Explore Publications</span>
            <h2>Related Research Articles.</h2>
            <p className="dos-doi-note" style={{ marginBottom: 20 }}>
              Explore complementary peer-reviewed reviews on butyrate, short-chain fatty acids, and
              microbiome health.
            </p>

            <div className="dos-related-grid">
              <article className="dos-related-card">
                <span className="dos-badge">PAPER 01 · Case Series</span>
                <h3>
                  Clinical outcomes following adjunctive use of a microencapsulated glycerol
                  tributyrate-containing intervention in patients with irritable bowel syndrome: A
                  retrospective case series
                </h3>
                <p>International Journal of Gastroenterology Research · 2026</p>
                <p>
                  This retrospective single-centre case series evaluates five adults with clinically
                  documented irritable bowel syndrome (two IBS-D, one IBS-C, two IBS-M) receiving
                  adjunctive microencapsulated glycerol tributyrate (500 mg twice daily) for 12
                  weeks alongside continued background management.
                </p>
                <a
                  href="/scientific-publications/microencapsulated-glycerol-tributyrate-ibs-case-series"
                  className="dos-btn"
                  style={{ alignSelf: 'flex-start' }}
                >
                  Read Research Dossier →
                </a>
              </article>

              <article className="dos-related-card">
                <span className="dos-badge is-green">PAPER 03 · Original Research Article</span>
                <h3>
                  Postbiotic Strategies and the Gut-Bladder Axis in Recurrent Urinary Tract
                  Infection: The Butyrate-Oxygen Hypothesis, Epithelial Hypoxia and the Intestinal
                  Uropathogen Reservoir
                </h3>
                <p>East African Scholars Journal of Medicine and Surgery · 2026</p>
                <p>
                  This article advances the butyrate-oxygen hypothesis for recurrent urinary tract
                  infection (rUTI): depletion of butyrate-producing Clostridia impairs colonocyte
                  PPAR-gamma and HIF signalling, increases luminal oxygen and nitrate, and permits
                  aerobic expansion of the intestinal uropathogenic E. coli reservoir.
                </p>
                <a
                  href="/scientific-publications/postbiotic-strategies-gut-bladder-axis-ruti"
                  className="dos-btn"
                  style={{ alignSelf: 'flex-start' }}
                >
                  Read Research Dossier →
                </a>
              </article>
            </div>

            <span className="dos-eyebrow">Connected Research</span>
            <h2>Related Third Biome science &amp; evidence</h2>
            <div className="dos-connected-grid">
              <a href="/science" className="dos-connected-card">
                <h3>Postbiotic Science</h3>
                <p>Mechanism of microencapsulated glycerol tributyrate (GTB™).</p>
                <span>Read more →</span>
              </a>
              <a href="/evidence" className="dos-connected-card">
                <h3>Clinical Evidence</h3>
                <p>CTRI-registered trial overview and cohort disclosures.</p>
                <span>Read more →</span>
              </a>
              <a href="/products/biome-balance" className="dos-connected-card">
                <h3>Biome Balance</h3>
                <p>Explore the 500 mg GTB™ daily formulation.</p>
                <span>Read more →</span>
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
