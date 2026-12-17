import { lazy, Suspense, useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import logo from '../assets/images/Brand-LOGO.webp';
import './publication-dossier.css';

const TabbyChatWidget = lazy(() => import('../components/TabbyChatWidget.jsx'));

const BIBLIOGRAPHIC_ROWS = [
  ['Authors', 'Dr. V. Ariarasudhan, Jayavardhini S.'],
  ['Journal', 'East African Scholars Journal of Medicine and Surgery'],
  ['Publisher', 'East African Scholars Publisher'],
  ['Publication Year', '2026'],
  ['Volume', '8'],
  ['Issue', '9'],
  ['Pages', '362–369'],
  ['Article Type', 'Review Article'],
];

const ABSTRACT_TEXT =
  'Recurrent urinary tract infection (rUTI) affects a large proportion of women after an initial episode and consumes a substantial share of community antibiotic prescribing, yet prevention remains unsatisfactory and recurrence incompletely explained. Approximately half of recurrences are caused by the strain responsible for the index infection, implying a host reservoir that antimicrobial treatment does not eradicate. That reservoir is the intestine. This review applies to that reservoir an established mechanism that governs its size. Depletion of butyrate-producing Clostridia reduces peroxisome proliferator-activated receptor gamma signalling in colonocytes, shifts epithelial metabolism away from beta-oxidation, raises luminal oxygen and nitrate availability and permits an aerobic expansion of Enterobacteriaceae, including Escherichia coli. Butyrate sustains the physiological hypoxia that restrains this expansion by stabilising hypoxia-inducible factor, and the pathway is pharmacologically reversible in animal models. Women with rUTI show depletion of richness and of butyrate-producing bacteria without a corresponding difference in E. coli abundance, an apparent paradox that the proposed mechanism resolves, because what is lost is the epithelial capacity to restrain expansion rather than the organism itself. At population scale, butyrate-producer abundance is inversely associated with hospitalisation for infection. Antibiotics deplete these taxa profoundly and for prolonged periods, which closes a plausible self-perpetuating loop. Restoration of the intestinal community by faecal microbiota transplantation reduces recurrence. Butyrate nevertheless does not appear among interventions evaluated in current syntheses of non-antibiotic prophylaxis. We set out the evidence, state the falsifiable predictions of the model, and outline the trial required to test it. We locate butyrate-directed intervention within the wider class of postbiotic and microbial-metabolite strategies, distinguish a butyrate precursor from a postbiotic as consensus defines it, and identify sustained colonic delivery as the unresolved translational requirement.';

const TAKEAWAYS = [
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
];

const APA_CITATION =
  'Ariarasudhan, V., & Jayavardhini, S. (2026). Postbiotic Strategies and the Gut-Bladder Axis in Recurrent Urinary Tract Infection: The Butyrate-Oxygen Hypothesis, Epithelial Hypoxia and the Intestinal Uropathogen Reservoir. East African Scholars Journal of Medicine and Surgery, 8(9), 362–369. https://doi.org/10.36349/easjms.2026.v08i09.001';

const BIBTEX_CITATION = `@article{ariarasudhan2026gut_bladder_ruti,
  author = {Ariarasudhan, V. and Jayavardhini, S.},
  title = {Postbiotic Strategies and the Gut-Bladder Axis in Recurrent Urinary Tract Infection: The Butyrate-Oxygen Hypothesis, Epithelial Hypoxia and the Intestinal Uropathogen Reservoir},
  journal = {East African Scholars Journal of Medicine and Surgery},
  year = {2026},
  volume = {8},
  number = {9},
  pages = {362--369},
  doi = {10.36349/easjms.2026.v08i09.001}
}`;

export default function Paper3GutBladderAxisPage() {
  const [copiedType, setCopiedType] = useState(null);

  useEffect(() => {
    document.title = 'Paper 03: Gut-Bladder Axis & rUTI | Third Biome Scientific Publications';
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
              <span className="dos-badge">PAPER 03</span>
              <span className="dos-badge">Review Article</span>
              <span className="dos-badge is-green">Peer-Reviewed</span>
              <span className="dos-badge is-green">Open Access</span>
              <span className="dos-badge">DOI</span>
            </div>

            <h1>
              Postbiotic Strategies and the Gut-Bladder Axis in Recurrent Urinary Tract Infection:
              The Butyrate-Oxygen Hypothesis, Epithelial Hypoxia and the Intestinal Uropathogen
              Reservoir
            </h1>
            <p className="dos-subtitle">
              Epithelial Hypoxia, PPAR-Gamma Signalling &amp; Falsifiable Clinical Trial Predictions
            </p>

            <div className="dos-meta-row">
              <span>
                <strong>Authors:</strong> Dr. V. Ariarasudhan, Jayavardhini S.
              </span>
              <span>
                <strong>Published online:</strong> October 14, 2026
              </span>
              <span>
                <strong>Category:</strong> Gut-Bladder Axis &amp; Epithelial Hypoxia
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
                <code className="dos-doi-code">10.36349/easjms.2026.v08i09.001</code>
                <p className="dos-doi-note">
                  Official publication identifier registered with CrossRef. Identified as a
                  peer-reviewed review article in East African Scholars Journal of Medicine and
                  Surgery. Distinct from Third Biome’s registered clinical trial endpoints.
                </p>
                <div className="dos-btn-stack">
                  <a
                    href="https://doi.org/10.36349/easjms.2026.v08i09.001"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dos-btn is-primary"
                  >
                    Open Official DOI Record ↗
                  </a>
                  <a
                    href="https://saspublishers.com/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="dos-btn"
                  >
                    Read on East African Scholars Publisher ↗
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
              Published in East African Scholars Journal of Medicine and Surgery
            </p>
            <div className="dos-card">
              <p className="dos-synthesis-lead" style={{ marginBottom: 0 }}>
                {ABSTRACT_TEXT}
              </p>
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
                physiological mechanisms. This article advances the butyrate-oxygen hypothesis for
                recurrent urinary tract infection (rUTI): depletion of butyrate-producing Clostridia
                impairs colonocyte PPAR-gamma and HIF signalling, increases luminal oxygen and
                nitrate, and permits aerobic expansion of the intestinal uropathogenic E. coli
                reservoir. It details the self-perpetuating antibiotic loop, defines four falsifiable
                predictions, and outlines the randomised trial needed to test distal colonic
                butyrate delivery.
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
                  href="https://saspublishers.com/"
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
                <span className="dos-badge is-green">PAPER 02 · Narrative Review</span>
                <h3>
                  The butyrate gap in Indian diets: fermentable substrate, colonic transit and
                  fermentation capacity, and the missing Indian baseline — a narrative review and
                  evidence-graded clinical framework
                </h3>
                <p>International Journal of Drug Delivery Technology · 2026</p>
                <p>
                  This narrative review synthesises Indian data across the three determinants of
                  colonic butyrate production — fermentable substrate, colonic transit, and
                  fermentation capacity — and translates them into a three-tier evidence-graded
                  framework for Indian clinicians.
                </p>
                <a
                  href="/scientific-publications/butyrate-gap-indian-diets-narrative-review"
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
