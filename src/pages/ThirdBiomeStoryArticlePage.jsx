import { lazy, Suspense, useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import logo from '../assets/images/Brand-LOGO.webp';
import coverImg from '../assets/images/journal/third-biome-story.png';
import './article-page.css';

const TabbyChatWidget = lazy(() => import('../components/TabbyChatWidget.jsx'));

const FAQS = [
  [
    'Q: Who founded Third Biome?',
    'A: Third Biome was co-founded by Jayavardhini and her physician co-founder in Chennai, India. The team brings pharmacology, biomedical science, and gut health specialization. The parent company, Aeobiome Healthcare, is DPIIT registered (2025) with a patent pending in India.',
  ],
  [
    'Q: What makes Third Biome different from other gut health brands in India?',
    'A: Third Biome is India\'s first patented postbiotic brand. While other brands focus on probiotics(live bacteria) or prebiotics (dietary fibre), Third Biome delivers Thirdbiome GTB (microencapsulated glycerol tributyrate)—a butyrate postbiotic that acts directly on the gut lining without relying on bacterial colonization. No Indian brand has done this before.',
  ],
  [
    'Q: What is the T3B Club?',
    'A: The T3B Club is Third Biome\'s membership-based, doctor-guided 30-day postbiotic protocol. Members receive Biome Balance sachets, a clinical gut protocol, weekly check-ins, the Gut Letter newsletters and access to our medical team. Cohort 4 opens in April 2026.',
  ],
  [
    'Q: Where is Third Biome available?',
    'A: Third Biome\'s public launch is on July 1, 2026, at thirdbiome.com. Prior to launch, products are available exclusively through the T3B Club cohort program. Join the waitlist now for early access.',
  ],
  [
    'Q: Is Third Biome\'s product clinically validated?',
    'A: Yes. Third Biome has run four cohorts of the T3B Club, with over 300 members tracking symptoms using our Gut Feeling scoring system. The formulation is based on peer-reviewed postbiotic and butyrate research and has been developed with clinical oversight.',
  ],
];

const CONNECTED = [
  ['Postbiotic Science', 'What postbiotics are and how GTB™ works.', '/science'],
  [
    'Clinical Evidence',
    'Trial methodology, outcomes, and limitations.',
    '/evidence',
  ],
  [
    'Scientific Publications',
    'Peer-reviewed papers and DOIs.',
    '/scientific-publications',
  ],
  ['Biome Balance', '500 mg GTB™ daily postbiotic.', '/products/biome-balance'],
];

export default function ThirdBiomeStoryArticlePage() {
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title =
      "Third Biome: The Complete Story of India's First Patented Postbiotic Brand | Third Biome Journal";
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="article-page">
      <Header />
      <main id="article-top">
        <section className="ar-hero">
          <div className="ar-shell">
            <a href="/journal" className="ar-breadcrumb">
              ← Back to Journal
            </a>
            <div className="ar-meta-bar">
              <span className="ar-badge">Gut Health</span>
              <span>JayaVardhini</span>
              <span>·</span>
              <span>10 March 2026</span>
              <span>·</span>
              <span>7 min read</span>
            </div>
            <h1>Third Biome: The Complete Story of India&apos;s First Patented Postbiotic Brand</h1>
            <div className="ar-hero-cover">
              <img
                src={coverImg}
                alt="Third Biome: The Complete Story of India's First Patented Postbiotic Brand"
              />
            </div>
          </div>
        </section>

        <section className="ar-body-section">
          <div className="ar-shell">
            <article className="ar-prose">
              <p>
                Every meaningful company starts with a question that refuses to go away. For Third
                Biome, that question first came up in a clinic in Chennai and kept repeating across
                hundreds of patient consultations: if gut health supplements have been widely used
                in India for over a decade, why are 300 million people still struggling with chronic
                digestive issues?
              </p>
              <p>
                This is the story of India’s first postbiotic brand—who built it, what inspired us,
                what the science revealed, and why we believe Third Biome will shape the future of
                gut health in India and beyond.
              </p>

              <h2>The Issue We Refused to Acknowledge</h2>
              <p>
                India has been selling probiotics—live bacteria marketed for digestive health—since
                the late 1990s. By 2024, the Indian probiotic market had crossed ₹1,500 crore. Yet,
                cases of IBS continued to rise. Bloating, acidity, and GERD had become almost
                routine in urban lifestyles. Antacids were being prescribed on an enormous scale,
                and still, patients kept coming back to clinics with the same issues—even after six
                months.
              </p>
              <p>
                The clinical frustration was undeniable. Probiotics were prescribed. Antacids were
                given. Dietary changes were recommended. Patients returned after six months—only
                for the same cycle to repeat itself. Over time, it became clear that the approach,
                not the patients, was the problem.
              </p>
              <div className="ar-callout">
                The probiotic market thrived. The gut health crisis deepened. These two things were
                true at the same time because the wrong problem was being solved.
              </div>

              <h2>Why Third Biome, Why Chennai, Why Now</h2>
              <p>
                Third Biome was founded in Chennai by Jayavardhini and her co-founder, a physician.
                The founding team brings together expertise in pharmacology, research and
                development, gut health, and biomedical business strategy. Their advisory board
                includes functional medicine practitioners and academic pharmacologists.
              </p>
              <p>
                Chennai was chosen intentionally. South India has a high concentration of
                health-conscious, digitally active, middle-income urban professionals. Cities like
                Chennai, Bangalore, Hyderabad, Coimbatore, and Kochi reflect the exact gut health
                challenges that postbiotics aim to address—frequent antibiotic use, changing urban
                diets, workplace stress, and a healthcare system that often focuses on symptoms
                rather than underlying microbiome issues.
              </p>
              <p>
                Third Biome operates under Aeobiome Healthcare (DPIIT, 2025), with a patent
                currently pending in India and plans for a PCT filing in global markets. The name
                itself shows the vision: the three biotics—prebiotics, probiotics, and
                postbiotics—show that postbiotics are the way modern science is going.
              </p>

              <h2>The Ingredient: Thirdbiome GTB (Microencapsulated Glycerol Tributyrate)</h2>
              <p>
                The Third Biome&apos;s central hero chemical is not a strain of bacteria. Thirdbiome
                GTB is a molecule that functions as a precise butyrate delivery vehicle.
              </p>
              <p>
                It is a naturally occurring ester of glycerol and butyric acid. Pharmaceutical
                literature has extensively reported the formulation issue with raw Thirdbiome GTB:
                it is volatile, has an unpleasant smell, and is absorbed too quickly in the upper gut
                before reaching the colon, where it is required. This issue was fixed by Third
                Biome&apos;s R&amp;D using their proprietary microencapsulation technology, which
                consists of protective microspheres that withstand stomach acid, release butyrate at
                intestinal pH, and transport it straight to the colonocytes, or gut lining cells,
                that require it most.
              </p>
              <p>
                We refer to this as Thirdbiome GTB (microencapsulated glycerol tributyrate). We
                believe it is the first postbiotic metabolite of its kind in Asia to be delivered in
                a consumer-friendly capsule format. It forms the base of our first product, Biome
                Balance, and serves as the scientific foundation for our entire 16-SKU pipeline.
              </p>

              <h2>What We Built: The T3B Club and the Cohort Model</h2>
              <p>
                We conducted four cohorts of the T3B Club, our membership-based, physician-led
                30-day postbiotic program, prior to Third Biome releasing a public product. More
                than 300 individuals from Chennai, Bangalore, Hyderabad, Coimbatore, and Kochi have
                completed at least one cohort. This was not a promotional activity. Our go-to-market
                approach included clinical validation.
              </p>
              <p>
                The model of the 30-day cohort was intentional. Every three to five days, the lining
                of the gut regenerates. Measurable structural improvement in the gut barrier can be
                attained at 30 days with steady butyrate supplementation from Thirdbiome GTB. A
                doctor-designed gut protocol, weekly WhatsApp check-ins, the Gut Letter newsletter,
                one CAPSULE each day, and direct communication with the clinical staff are all
                provided to members. Weekly progress is monitored by our symptom grading system, The
                Gut Feeling.
              </p>
              <p>
                Our cohort model is our proof of concept, our social proof engine, and our community
                builder all at once. 300 members before a public launch is not common. It is
                intentional.
              </p>

              <h2>The 16-SKU Vision: Building India&apos;s Postbiotic FMCG Giant</h2>
              <p>
                Thirdbiome GTB (microencapsulated glycerol tributyrate) is the primary postbiotic in
                Biome Balance, the company&apos;s initial product, which focuses on gut health. The
                product serves as the base. The bodily systems that gut health regulates are covered
                by this pipeline:
              </p>
              <ul>
                <li>
                  <strong>PCOD and hormonal health</strong>—utilizing research on the estrobolome,
                  which links the gut microbiome to the metabolism of estrogen
                </li>
                <li>
                  <strong>Weight management</strong>—SCFA-mediated metabolic signaling and insulin
                  sensitivity assistance for weight control
                </li>
                <li>
                  <strong>Sleep</strong>—serotonin and GABA precursor routes generated from the gut
                </li>
                <li>
                  <strong>Skin</strong>—lowering systemic inflammation that causes acne and eczema
                  through the gut-skin axis
                </li>
                <li>
                  <strong>Liver health</strong>—ostbiotic assistance for the fastest-growing
                  metabolic disorder in India, non-alcoholic fatty liver disease
                </li>
                <li>
                  <strong>Protein</strong>—gut-friendly sports nutrition using postbiotic-enhanced
                  protein formulations
                </li>
              </ul>
              <p>
                The long-term goal is to create India&apos;s postbiotic FMCG powerhouse—postbiotic
                beverages, cosmetics, and personal care products—similar to what Nestlé and Unilever
                did in conventional FMCG, but with the microbiome as the scientific foundation. We
                plan to expand into the United Arab Emirates, South Asia, Europe, and the United
                States within 18 to 24 months.
              </p>

              <h2>Why the Word &apos;Postbiotic&apos; Belongs to the Third Biome of India</h2>
              <p>
                Brand categories are defined by innovators who invest in education. Before Third
                Biome, no company in India had the term &quot;postbiotic.&quot; We are developing
                the category. Each blog post, Quora response, clinical interaction, and T3B Club
                member&apos;s understanding of probiotics and postbiotics contributes to the creation
                of a category. In 2026, Third Biome must be the answer when an Indian consumer
                searches for &quot;postbiotic supplement India.&quot; With every product choice we
                make and every piece of content we produce, we are moving in that direction.
              </p>

              <h2>Frequently Asked Questions</h2>
              <div className="ar-faq-list">
                {FAQS.map(([q, a], idx) => {
                  const open = openFaq === idx;
                  return (
                    <div className="ar-faq-item" key={q}>
                      <button
                        type="button"
                        className="ar-faq-btn"
                        aria-expanded={open}
                        onClick={() => setOpenFaq(open ? -1 : idx)}
                      >
                        <span>{q}</span>
                        <span>{open ? '−' : '+'}</span>
                      </button>
                      {open && <div className="ar-faq-body">{a}</div>}
                    </div>
                  );
                })}
              </div>

              <div className="ar-callout">
                Ready to experience the postbiotic difference? Third Biome&apos;s Biome Balance,
                powered by Thirdbiome GTB, is India&apos;s first patented postbiotic
                capsule—developed in Chennai, backed by science, and tailored for the Indian gut.
                Join the T3B Club waitlist at{' '}
                <a href="/" style={{ textDecoration: 'underline', fontWeight: 600 }}>
                  thirdbiome.com
                </a>{' '}
                and take our free{' '}
                <a href="/gut-score" style={{ textDecoration: 'underline', fontWeight: 600 }}>
                  Gut Health Quiz
                </a>{' '}
                to find your gut health score in just 3 minutes.
              </div>

              <div className="ar-cta-row">
                <a href="/products/biome-balance" className="ar-btn-primary">
                  Shop Biome Balance →
                </a>
                <a href="/journal" className="ar-btn-secondary">
                  More articles
                </a>
              </div>

              <div className="ar-meta-cards">
                <div className="ar-info-card">
                  <p className="ar-kicker">Author</p>
                  <h3>JayaVardhini</h3>
                  <p>Third Biome (Aeobiome Healthcare)</p>
                </div>
                <div className="ar-info-card">
                  <p className="ar-kicker">Summary</p>
                  <h3>Article takeaways</h3>
                  <ul>
                    <li>
                      Postbiotics deliver finished microbial metabolites such as butyrate directly
                      to the colon without relying on live bacterial survival.
                    </li>
                    <li>
                      Microencapsulated glycerol tributyrate (GTB™) is formulated to bypass
                      upper-GI breakdown.
                    </li>
                    <li>
                      Explore our peer-reviewed publications and CTRI-registered trial disclosures
                      for full study scope and limitations.
                    </li>
                  </ul>
                </div>
              </div>
            </article>
          </div>
        </section>

        <section className="ar-research-section">
          <div className="ar-shell">
            <p className="ar-kicker">Connected research</p>
            <h2>Continue reading &amp; supporting research</h2>
            <div className="ar-research-grid">
              {CONNECTED.map(([title, desc, href]) => (
                <a className="ar-research-card" href={href} key={title}>
                  <div>
                    <h3>{title}</h3>
                    <p>{desc}</p>
                  </div>
                  <strong>Read more →</strong>
                </a>
              ))}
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
