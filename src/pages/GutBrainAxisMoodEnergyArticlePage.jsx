import { lazy, Suspense, useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import logo from '../assets/images/Brand-LOGO.webp';
import coverImg from '../assets/images/journal/why-gut-affects-mood.png';
import './article-page.css';

const TabbyChatWidget = lazy(() => import('../components/TabbyChatWidget.jsx'));

const FAQS = [
  [
    'Q: What is the gut-brain axis?',
    'A: The gut-brain axis is the bidirectional communication network between the gut\'s enteric nervous system and the brain\'s central nervous system, mediated by the vagus nerve, immune signals, and neurotransmitters. The gut sends approximately 90% of signals to the brain, making gut health a primary driver of mood, cognition, and energy.',
  ],
  [
    'Q: Does gut health affect mood?',
    'A: Yes. The gut produces 90-95% of the body\'s serotonin. When the gut lining is compromised—as it is in butyrate deficiency—serotonin production decreases. Gut inflammation also raises systemic cytokines that cross the blood-brain barrier and impair dopamine signaling. Gut health is directly and mechanistically connected to mood.',
  ],
  [
    'Q: Can fixing my gut reduce brain fog?',
    'A: For brain fog caused by gut-derived systemic inflammation — the most common type in urban Indian professionals — yes. When Thirdbiome GTB restores gut lining integrity and reduces intestinal permeability, the inflammatory cytokine load on the brain decreases, and cognitive function often improves. Join the T3B Club at thirdbiome.com to start your 30-day protocol.',
  ],
  [
    'Q: What causes the 3pm energy crash?',
    'A: The 3pm crash in Indian professionals is often driven by butyrate deficiency affecting mitochondrial energy production, gut-derived inflammation disrupting cortisol rhythm, and poor gut lining integrity allowing endotoxins into circulation that impair cellular energy metabolism. It is frequently a gut problem, not a sleep or diet problem.',
  ],
  [
    'Q: How does Third Biome address the gut-brain connection?',
    'A: Thirdbiome GTB delivers butyrate directly to the gut lining, repairing tight junctions, reducing intestinal permeability, and lowering the systemic inflammation that drives gut-brain axis disruption. The result—through restored serotonin synthesis, reduced neuroinflammation, and normalised cortisol rhythm—is improved mood, focus, and energy.',
  ],
  [
    'Q: Is brain fog a symptom of gut problems?',
    'A: For many urban Indians, yes. Chronic brain fog without a primary neurological cause is frequently a manifestation of gut-derived inflammation crossing the blood-brain barrier. IBS, leaky gut, and microbiome dysbiosis are all associated with cognitive symptoms in the research literature.',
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

export default function GutBrainAxisMoodEnergyArticlePage() {
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title =
      'The Gut-Brain Axis: How Your Gut Controls Your Mood, Focus, and Energy | Third Biome Journal';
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
              <span>15 March 2026</span>
              <span>·</span>
              <span>8 min read</span>
            </div>
            <h1>The Gut-Brain Axis: How Your Gut Controls Your Mood, Focus, and Energy</h1>
            <div className="ar-hero-cover">
              <img
                src={coverImg}
                alt="The Gut-Brain Axis: How Your Gut Controls Your Mood, Focus, and Energy"
              />
            </div>
          </div>
        </section>

        <section className="ar-body-section">
          <div className="ar-shell">
            <article className="ar-prose">
              <p>
                You are sitting in a meeting in Bangalore. The presentation is important. You have
                prepared. But the thoughts are slow, the focus is scattered, and there is a
                low-grade fog behind your eyes that makes clear thinking feel effortful. You blame
                poor sleep. You blame your workload. You reach for another coffee. You have not
                considered your gut. You should. Because your gut sends 500 million nerve signals to
                your brain every single day — and if the gut is inflamed, dysbiotic, or
                butyrate-deficient, many of those signals are disrupted. The brain fog, the mood
                instability, the 3 pm crash—for millions of Indian professionals, these are gut
                problems wearing the mask of mental health challenges.
              </p>

              <h2>What Is the Gut-Brain Axis?</h2>
              <p>
                The gut-brain axis (GBA) is a bidirectional communication network between the
                central nervous system (CNS) and the enteric nervous system (ENS), the gut&apos;s
                own intrinsic neural network. This system involves the vagus nerve, the
                hypothalamic-pituitary-adrenal (HPA) axis, the immune system, and a complex array of
                neurotransmitters and neuropeptides, many of which are produced or regulated in the
                gut.
              </p>
              <p>
                The ENS contains over 500 million neurons — more than the spinal cord. The vagus
                nerve — the longest cranial nerve in the body — runs from the brainstem to the
                colon, transmitting information in both directions. Critically, approximately 90% of
                vagal signals travel from the gut to the brain, not the other way around. This means
                the gut is more often telling the brain how to function than receiving instructions
                from it.
              </p>
              <p>
                Your gut is not just processing food. It is continuously reporting on your internal
                environment to your brain, influencing your mood, cognition, stress response, and
                energy regulation in real time.
              </p>

              <h2>The Serotonin Fact Nobody Told You</h2>
              <p>
                Approximately 90 to 95% of the body&apos;s serotonin — the neurotransmitter most
                associated with mood stability, social confidence, and emotional regulation — is
                produced in the gut, not the brain. Specifically, serotonin is synthesised by
                enterochromaffin cells in the gut lining, using tryptophan from the diet as a
                precursor.
              </p>
              <p>
                Here is the critical dependency: serotonin production in the gut requires an intact
                gut lining and a balanced microbiome. When the gut lining is compromised—as it is in
                the vast majority of urban Indians with butyrate deficiency—enterochromaffin cell
                function is disrupted. Serotonin synthesis decreases. And the downstream effects
                show up not in the gut, but in the brain: low mood, anxiety, poor emotional
                regulation, and disrupted sleep.
              </p>
              <div className="ar-callout">
                Butyrate—delivered via Thirdbiome GTB—supports gut lining integrity, which directly
                supports enterochromaffin cell function and serotonin synthesis. This is the
                gut-brain axis mechanism through which Third Biome addresses mental performance
                alongside gut health.
              </div>

              <h2>Gut Inflammation and Brain Fog: The Cytokine Connection</h2>
              <p>
                When the gut lining is compromised (leaky gut), bacterial endotoxins — specifically
                lipopolysaccharides (LPS) from gram-negative bacteria — enter the bloodstream. The
                resulting endotoxemia triggers a systemic inflammatory response, raising circulating
                levels of proinflammatory cytokines, including IL-6, IL-1β, and TNF-alpha.
              </p>
              <p>
                These cytokines cross the blood-brain barrier. Inside the brain, they suppress the
                activity of dopamine-producing neurons in the prefrontal cortex and reduce
                neurotrophin production (particularly BDNF — brain-derived neurotrophic factor). The
                result is impaired executive function, reduced working memory, slowed processing
                speed, and diminished motivation — what most people call brain fog.
              </p>
              <p>
                This is not a metaphorical connection. It is a documented neuroinflammatory pathway,
                consistently demonstrated in research on IBS, IBD, and systemic inflammation. And it
                is why individuals with chronic gut inflammation frequently report cognitive
                symptoms even without any primary neurological condition.
              </p>

              <h2>Energy, the Microbiome, and the 3 PM Crash</h2>
              <p>
                The 3pm energy crash—universal enough to be a cultural phenomenon in Indian office
                culture—has a microbiome explanation that goes beyond inadequate sleep or
                insufficient caffeine.
              </p>
              <p>
                Short-chain fatty acids, including butyrate, are significant contributors to
                cellular energy production. They feed mitochondria in gut cells and peripheral
                tissues, supporting stable ATP production throughout the day. When butyrate levels
                are low, mitochondrial function in gut cells is impaired, systemic inflammation
                rises, and the inflammatory cytokine load further disrupts energy metabolism in
                peripheral cells—including muscle and brain cells.
              </p>
              <p>
                Add to this the cortisol rhythm: cortisol, which naturally peaks in the morning and
                falls through the afternoon, becomes dysregulated under chronic gut inflammation.
                When gut-derived inflammatory signals keep cortisol elevated longer than normal, the
                afternoon drop becomes more pronounced—felt as the 3 pm crash.
              </p>

              <h2>The Stress-Gut Cycle: Why Urban India Is Caught in It</h2>
              <p>
                The gut-brain axis is bidirectional—stress affects the gut, and gut dysfunction
                amplifies stress. This creates a self-reinforcing cycle that is particularly
                prevalent among India&apos;s urban professional class:
              </p>
              <ul>
                <li>
                  Work stress elevates cortisol, which suppresses gut microbiome diversity and reduces
                  butyrate production.
                </li>
                <li>
                  Butyrate deficiency weakens the gut lining, increasing intestinal permeability and
                  systemic inflammation.
                </li>
                <li>
                  Systemic inflammation raises circulating cytokines, which cross the blood-brain
                  barrier and impair dopamine and serotonin signalling.
                </li>
                <li>
                  Impaired neurotransmitter function reduces stress resilience, making the next
                  stressor feel more overwhelming.
                </li>
                <li>Heightened stress response further elevates cortisol, restarting the cycle.</li>
              </ul>
              <p>
                Breaking this cycle requires addressing the gut-brain axis at its biological root.
                Thirdbiome GTB—by restoring butyrate to the gut lining—reduces intestinal
                permeability, lowers the endotoxemia that drives systemic inflammation, supports
                serotonin synthesis, and creates the biological conditions for improved stress
                resilience.
              </p>

              <h2>What Thirdbiome GTB Does for Your Brain</h2>
              <p>
                Third Biome does not market Thirdbiome GTB (microencapsulated glycerol tributyrate)
                as a brain supplement. It is a postbiotic gut health supplement. But through the
                gut-brain axis mechanisms described above, the following cognitive and mood-related
                benefits are scientifically plausible outcomes of improved gut health:
              </p>
              <ul>
                <li>
                  Reduced brain fog through lower systemic inflammation and reduced cytokine burden
                  on the prefrontal cortex
                </li>
                <li>
                  More stable mood through restored gut lining integrity and serotonin precursor
                  availability
                </li>
                <li>
                  Better afternoon energy through mitochondrial support and normalised cortisol
                  rhythm
                </li>
                <li>
                  Improved stress resilience through reduced HPA axis dysregulation driven by gut
                  inflammation
                </li>
                <li>
                  Better sleep quality through gut-derived serotonin and GABA precursor signalling
                </li>
              </ul>
              <p>
                The gut is the upstream driver of downstream mental performance. Fix the gut—with the
                right postbiotic tool—and the cognitive and emotional benefits often follow without
                any additional intervention.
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
