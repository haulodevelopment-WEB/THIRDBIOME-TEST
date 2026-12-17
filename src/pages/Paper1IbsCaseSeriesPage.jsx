import { lazy, Suspense, useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import logo from '../assets/images/Brand-LOGO.webp';
import './publication-dossier.css';

const TabbyChatWidget = lazy(() => import('../components/TabbyChatWidget.jsx'));

const BIBLIOGRAPHIC_ROWS = [
  ['Authors', 'Dr. Naresh Kumar'],
  ['Journal', 'International Journal of Gastroenterology Research'],
  ['Publisher', 'International Journal of Gastroenterology Research'],
  ['Publication Year', '2026'],
  ['Volume', '8'],
  ['Issue', '2'],
  ['Pages', '26–31'],
  ['Article Type', 'Review Article'],
];

const ABSTRACT_SECTIONS = [
  {
    heading: 'Background',
    text: 'Irritable bowel syndrome (IBS) is a chronic disorder of gut-brain interaction characterised by recurrent abdominal pain and altered bowel habit. Symptoms frequently persist despite dietary and pharmacological management. Butyrate contributes to intestinal epithelial metabolism, barrier integrity and cellular signalling. Microencapsulated glycerol tributyrate (tributyrin) represents an alternative strategy for intestinal butyrate delivery, although IBS-specific evidence remains limited.',
  },
  {
    heading: 'Methods',
    text: 'This retrospective single-centre case series included five adults with clinically documented IBS who had received adjunctive microencapsulated glycerol tributyrate during routine clinical care at a single outpatient clinic in Pammal, Chennai, India, during 2025. Patients received a commercially available formulation containing 500 mg of microencapsulated glycerol tributyrate twice daily after meals for 12 weeks, alongside continued background management. Outcomes were assessed at baseline and at weeks 4, 8 and 12 using the IBS Severity Scoring System (IBS-SSS), the Bristol Stool Form Scale, symptom history, rescue-medication use, adherence and adverse-event monitoring.',
  },
  {
    heading: 'Results',
    text: 'The series comprised two patients with IBS-D, one with IBS-C and two with IBS-M. Mean IBS-SSS declined from 305.4 at baseline to 251.4, 196.4 and 147.0 at weeks 4, 8 and 12 respectively. The mean reduction by week 12 was 158.4 points (51.8%), with individual reductions of 140 to 174 points. Abdominal pain, bloating, urgency, stool consistency, bowel regularity and functional interference improved. Rescue-medication use decreased in all five patients. One patient reported transient abdominal rumbling; no serious adverse event or treatment discontinuation occurred.',
  },
  {
    heading: 'Conclusion',
    text: 'Use of adjunctive microencapsulated glycerol tributyrate was temporally associated with symptom improvement over 12 weeks and the intervention was well tolerated. The small uncontrolled series, continued background therapy and absence of direct butyrate or microbiome measurement limit causal interpretation. These findings remain hypothesis-generating.',
  },
];

const TAKEAWAYS = [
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
];

const APA_CITATION =
  'Kumar N. (2026). Clinical outcomes following adjunctive use of a microencapsulated glycerol tributyrate-containing intervention in patients with irritable bowel syndrome: A retrospective case series. International Journal of Gastroenterology Research, 8(2), 26–31. doi: 10.33545/26646439.2026.v8.i2a.34';

const BIBTEX_CITATION = `@article{kumar2026tributyrate_ibs,
  author = {Kumar, Naresh},
  title = {Clinical outcomes following adjunctive use of a microencapsulated glycerol tributyrate-containing intervention in patients with irritable bowel syndrome: A retrospective case series},
  journal = {International Journal of Gastroenterology Research},
  year = {2026},
  volume = {8},
  number = {2},
  pages = {26--31},
  doi = {10.33545/26646439.2026.v8.i2a.34}
}`;

export default function Paper1IbsCaseSeriesPage() {
  const [copiedType, setCopiedType] = useState(null);

  useEffect(() => {
    document.title = 'Paper 01: IBS Case Series | Third Biome Scientific Publications';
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
              <span className="dos-badge">PAPER 01</span>
              <span className="dos-badge">Review Article</span>
              <span className="dos-badge is-green">Peer-Reviewed</span>
              <span className="dos-badge is-green">Open Access</span>
              <span className="dos-badge">DOI</span>
            </div>

            <h1>
              Clinical outcomes following adjunctive use of a microencapsulated glycerol
              tributyrate-containing intervention in patients with irritable bowel syndrome: A
              retrospective case series
            </h1>
            <p className="dos-subtitle">
              12-Week Retrospective Case Series Across IBS-D, IBS-C and IBS-M Phenotypes
            </p>

            <div className="dos-meta-row">
              <span>
                <strong>Authors:</strong> Dr. Naresh Kumar
              </span>
              <span>
                <strong>Published online:</strong> October 29, 2026
              </span>
              <span>
                <strong>Category:</strong> Irritable Bowel Syndrome &amp; Tributyrin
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
                <code className="dos-doi-code">10.33545/26646439.2026.v8.i2a.34</code>
                <p className="dos-doi-note">
                  Official publication identifier registered with CrossRef. Identified as a
                  peer-reviewed review article in International Journal of Gastroenterology Research.
                  Distinct from Third Biome’s registered clinical trial endpoints.
                </p>
                <div className="dos-btn-stack">
                  <a
                    href="https://doi.org/10.33545/26646439.2026.v8.i2a.34"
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
                    Read on International Journal of Gastroenterology Research ↗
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
              Published in International Journal of Gastroenterology Research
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
                physiological mechanisms. This retrospective single-centre case series evaluates five
                adults with clinically documented irritable bowel syndrome (two IBS-D, one IBS-C,
                two IBS-M) receiving adjunctive microencapsulated glycerol tributyrate (500 mg twice
                daily) for 12 weeks alongside continued background management. Mean IBS-SSS
                declined by 51.8% (158.4 points, from 305.4 at baseline to 147.0 at week 12),
                accompanied by reduced rescue-medication use and 94.0% mean adherence; given the
                small uncontrolled design, findings remain hypothesis-generating.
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
                <span className="dos-badge">PAPER 02 · Narrative Review</span>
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
