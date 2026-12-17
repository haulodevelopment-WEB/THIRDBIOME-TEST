import { lazy, Suspense, useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import logo from '../assets/images/Brand-LOGO.webp';
import coverImg from '../assets/images/journal/gut-brain-connection.png';
import './article-page.css';

const TabbyChatWidget = lazy(() => import('../components/TabbyChatWidget.jsx'));

const FAQS = [
  [
    'Q. Can stress change your gut microbiome?',
    'Stress can influence several aspects of gut function, including motility, secretion and the gut-brain signalling system. Stress and the gut can therefore influence one another rather than operating independently.',
  ],
  [
    'Q. Can gut health influence sleep?',
    'The gut and brain communicate through neural, immune and chemical pathways, and sleep is part of this broader gut-brain relationship. However, poor sleep has many potential causes and shouldn\'t automatically be attributed to gut health.',
  ],
  [
    'Q. Can antibiotics affect the gut-brain axis?',
    'Antibiotics can alter the gut microbiome. Because gut microbes participate in producing metabolites and communicating with the host, changes to the microbiome can potentially affect processes involved in gut-brain signalling.',
  ],
  [
    'Q. Can gut problems cause brain fog?',
    'Gut function and cognitive symptoms can be connected through mechanisms involving the gut barrier, immune signalling and neural communication. However, brain fog is not a medical diagnosis and has many possible causes.',
  ],
  [
    'Q. Are postbiotics better than probiotics?',
    'Not necessarily. They are different approaches. Probiotics provide live microorganisms, while postbiotic approaches focus on beneficial microbial compounds or preparations. The appropriate approach depends on the specific biological goal and individual context.',
  ],
  [
    'Q. What does butyrate do?',
    'Butyrate is a short-chain fatty acid produced when gut microbes ferment dietary fibre. It serves as a primary energy source for colonocytes and plays an important role in normal gut barrier function.',
  ],
  [
    'Q. Can diet alone support the gut-brain axis?',
    'Diet is an important foundation. A diverse, fibre-rich diet provides substrates for microbial fermentation and SCFA production. Sleep, exercise and stress management also contribute to overall gut-brain health.',
  ],
  [
    'Q. How long does it take to improve gut health?',
    'There is no single timeline that applies to everyone. Gut responses depend on diet, microbiome composition, lifestyle and individual circumstances.',
  ],
];

const MYTHS = [
  [
    'Myth: The brain controls the gut, so the relationship is mainly one-way.',
    'Reality: Communication runs in both directions through neural, immune, hormonal and microbial pathways.',
  ],
  [
    'Myth: Gut-produced serotonin simply travels to the brain.',
    'Reality: Gut and brain serotonin systems are more complex than a direct transfer model.',
  ],
  [
    'Myth: Brain fog always means you have a gut problem.',
    'Reality: Brain fog has many possible causes and should not automatically be attributed to the gut.',
  ],
  [
    'Myth: More probiotics automatically means better gut health.',
    'Reality: Probiotic effects can depend on the strain, individual and gut environment.',
  ],
  [
    'Myth: Gut health can be fixed with one supplement.',
    'Reality: Diet, sleep, stress, physical activity and the wider gut ecosystem all matter.',
  ],
  [
    'Myth: “Gut-brain imbalance” is a medical diagnosis.',
    'Reality: It is a descriptive term, while the gut-brain axis itself is an established area of research.',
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

export default function GutTalksToBrainArticlePage() {
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title =
      'How Your Gut Talks to Your Brain: The Science Behind the Gut-Brain Axis, Mood & Mental Well-being | Third Biome Journal';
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
              <span>3 September 2026</span>
              <span>·</span>
              <span>5 min read</span>
            </div>
            <h1>
              How Your Gut Talks to Your Brain: The Science Behind the Gut-Brain Axis, Mood &amp;
              Mental Well-being
            </h1>
            <div className="ar-hero-cover">
              <img
                src={coverImg}
                alt="How Your Gut Talks to Your Brain: The Science Behind the Gut-Brain Axis, Mood & Mental Well-being"
              />
            </div>
          </div>
        </section>

        <section className="ar-body-section">
          <div className="ar-shell">
            <article className="ar-prose">
              <p>
                You can feel perfectly fine mentally and then notice that a stressful week changes
                your digestion.
              </p>
              <p>
                Or you may experience bloating, poor sleep, low energy and difficulty concentrating
                at roughly the same time. These symptoms can feel unrelated. But your gut and brain
                are connected through a continuous, two-way communication system known as the
                gut-brain axis. This communication involves the nervous system, immune system,
                hormones and, importantly, the metabolites produced by your gut microbes.
              </p>
              <p>
                One of the most studied of these metabolites is butyrate, a short-chain fatty acid
                produced when gut bacteria ferment dietary fibre. Butyrate is the primary energy
                source for the cells lining the colon, linking what happens in the gut to the
                health of the intestinal barrier and the signals sent beyond it.
              </p>
              <p>
                The important point is that not every mood or cognitive symptom “comes from the
                gut.” It doesn’t. The gut-brain relationship is complex, and symptoms such as
                fatigue, brain fog, anxiety or poor sleep can have many causes. But understanding
                this connection can explain why digestive health and mental well-being are often
                discussed together.
              </p>

              <h2>Can Your Gut Really Affect Your Mood?</h2>
              <p>Yes - but the relationship is complex.</p>
              <p>The gut and brain communicate continuously in both directions.</p>
              <p>The gut-brain axis involves:</p>
              <ul>
                <li>The vagus nerve</li>
                <li>Immune signalling</li>
                <li>Hormonal pathways</li>
                <li>Microbial metabolites</li>
                <li>Chemical signalling</li>
              </ul>
              <p>
                These signals can influence processes involved in digestion, stress responses,
                inflammation and brain function. However, gut health is one component of overall
                mental well-being, not a standalone explanation or treatment for mental-health
                conditions.
              </p>
              <p>A useful way to understand the relationship is:</p>
              <div className="ar-pathway">
                What reaches the colon → What microbes produce → The condition of the gut
                environment → Signals sent through the body → How those systems respond
              </div>
              <p>
                This is why the gut-brain axis is more than simply a story about “happy bacteria.”
                It is a biological communication network.
              </p>

              <h2>What Is the Gut-Brain Axis?</h2>
              <p>
                The gut-brain axis is the two-way communication system connecting the gastrointestinal
                tract and the brain.
              </p>
              <p>It includes several overlapping pathways:</p>

              <h3>1. The Vagus Nerve</h3>
              <p>
                The vagus nerve is one of the major communication routes between the gut and brain.
                It allows information from the gastrointestinal tract to reach the nervous system
                and helps coordinate processes including digestion and responses to physiological
                changes. This is one reason stress can affect your stomach and why changes occurring
                in the gut can influence signals reaching the brain.
              </p>

              <h3>2. Immune Signalling</h3>
              <p>
                The gut is closely connected to the immune system. The intestinal barrier controls
                what moves between the gut and the body&apos;s internal environment. When the gut
                environment changes, immune signalling can change with it. This is one pathway
                through which gut health can have effects beyond digestion.
              </p>

              <h3>3. Microbial Metabolites</h3>
              <p>Your gut bacteria don&apos;t simply exist inside your digestive tract.</p>
              <p>They produce molecules.</p>
              <p>One important group is short-chain fatty acids (SCFAs), including:</p>
              <ul>
                <li>Butyrate</li>
                <li>Acetate</li>
                <li>Propionate</li>
              </ul>
              <p>These metabolites are produced when gut microbes ferment dietary fibre.</p>
              <p>
                Among them, butyrate is particularly important for the colon, where it serves as a
                major energy source for colonocytes the cells lining the colon.
              </p>

              <h3>4. Neurotransmitters and Other Chemical Signals</h3>
              <p>
                The gut microbiome is also involved in a complex network of chemical signalling that
                includes neurotransmitter-related pathways. Serotonin, GABA and dopamine are
                frequently discussed in gut-brain research.
              </p>
              <p>
                However, this relationship should not be oversimplified. For example, the fact that
                much of the body&apos;s serotonin is produced in the gut does not mean that
                gut-produced serotonin simply travels into the brain and determines mood. The
                gut-brain axis involves multiple interacting pathways rather than one molecule
                controlling how you feel.
              </p>

              <h2>Why Can Poor Gut Health Affect Mood and Mental Well-being?</h2>
              <p>The relationship is complex, but several mechanisms are being studied.</p>

              <h3>Microbiome Changes</h3>
              <p>
                Changes in the composition and activity of gut microbes can alter the compounds they
                produce.
              </p>

              <h3>Gut Barrier Function</h3>
              <p>
                The intestinal lining acts as a selective barrier between the gut and the
                bloodstream. Its condition influences what the body is exposed to from the gut.
              </p>

              <h3>Immune Signalling</h3>
              <p>
                Changes in the gut environment can influence immune signalling, which can
                communicate with other systems in the body.
              </p>

              <h3>Stress Response</h3>
              <p>
                Stress itself can alter gut motility, secretion and other aspects of gastrointestinal
                function, creating a two-way feedback loop.
              </p>
              <p>This means the relationship can look something like:</p>
              <div className="ar-pathway">
                Stress → Gut changes → Altered signalling → Further physiological response
              </div>
              <p>Rather than being a simple one-directional cause.</p>

              <h2>Why Do Some People Experience Both Bloating and Brain Fog?</h2>
              <p>
                This is one of the more interesting questions within the gut-brain conversation.
              </p>
              <p>
                Bloating and difficulty concentrating can occur together, but that does not mean one
                necessarily causes the other. One possible connection is the shared gut environment.
                When gut microbes ferment dietary fibre, they produce gases as well as metabolites
                such as SCFAs.
              </p>
              <p>
                Changes in fermentation can therefore influence how the digestive system feels. At
                the same time, the gut communicates with the rest of the body through immune and
                neural pathways. This creates a potential connection between symptoms experienced
                locally in the digestive system and symptoms experienced elsewhere.
              </p>
              <p>
                An important distinction is that “gut-brain imbalance” is not a formal medical
                diagnosis. It is a descriptive term for a pattern of symptoms that can occur
                together.
              </p>
              <p>A recurring cluster can include:</p>
              <ul>
                <li>Bloating or irregular digestion</li>
                <li>Low or unstable energy</li>
                <li>Disrupted sleep</li>
                <li>Difficulty concentrating</li>
              </ul>
              <p>
                These symptoms can have many causes, so persistent or severe symptoms should be
                assessed by an appropriate healthcare professional.
              </p>

              <h2>What Role Does Butyrate Play in the Gut-Brain Axis?</h2>
              <p>
                Butyrate provides an important link between diet, the microbiome and gut function.
              </p>
              <p>The basic process is:</p>
              <div className="ar-pathway">
                Dietary fibre → Gut bacteria → Fermentation → Butyrate → Colon cells → Gut barrier
              </div>
              <p>
                Butyrate is the primary fuel source for colonocytes. These cells form the lining of
                the colon and contribute to maintaining the intestinal barrier. That makes butyrate
                important not simply because it is a “gut health molecule,” but because it is part
                of the underlying biology that supports normal colon function. From there, the gut
                communicates with the wider body through immune and neural pathways.
              </p>
              <p>
                This is also why gut health cannot be reduced to simply counting how many “good
                bacteria” someone has. Microbial function matters too.
              </p>

              <h2>What Everyday Habits Can Disrupt the Gut-Brain Axis?</h2>
              <p>
                Several everyday factors can influence the gut environment and gut-brain
                communication.
              </p>

              <h3>Low Fibre Intake</h3>
              <p>
                Fibre provides the raw material that gut microbes ferment into SCFAs such as
                butyrate. A diet consistently low in fermentable fibre can therefore reduce the
                substrate available for microbial fermentation.
              </p>
              <p>In the Indian diet, useful sources include:</p>
              <ul>
                <li>Whole dals and legumes</li>
                <li>Millets such as ragi and bajra</li>
                <li>Whole grains</li>
                <li>Vegetables such as okra and beans</li>
                <li>Foods containing resistant starch, including cooled cooked rice</li>
              </ul>
              <p>
                The goal is not simply “more fibre” but a diverse range of minimally refined plant
                foods.
              </p>

              <h3>Irregular Meal Timing</h3>
              <p>
                Meal timing interacts with the daily rhythms of digestion and the gut microbiome.
                Consistently irregular eating patterns may disrupt these rhythms.
              </p>

              <h3>Short Sleep</h3>
              <p>
                Sleep and the gut-brain axis influence one another. Poor sleep can affect
                physiological processes involved in gut function, while changes in the gut can also
                interact with sleep-related signalling.
              </p>

              <h3>Chronic Stress</h3>
              <p>Stress is one of the clearest examples of two-way gut-brain communication.</p>
              <p>The brain can influence:</p>
              <ul>
                <li>Gut motility</li>
                <li>Secretion</li>
                <li>Digestive function</li>
              </ul>
              <p>At the same time, signals originating in the gut can influence the nervous system.</p>

              <h2>Can Improving Gut Health Improve Mental Well-being?</h2>
              <p>
                It may support overall well-being, but gut health should not be treated as a
                standalone solution for mental-health conditions.
              </p>
              <p>The foundations remain straightforward:</p>
              <ul>
                <li>Eat a diverse, fibre-rich diet.</li>
                <li>Get adequate sleep.</li>
                <li>Stay physically active.</li>
                <li>Manage chronic stress.</li>
                <li>Support a diverse gut microbiome.</li>
                <li>Consider prebiotics, probiotics or postbiotics based on individual needs and evidence.</li>
              </ul>
              <p>
                The important distinction is between supporting a biological system and claiming to
                treat a disease.
              </p>
              <p>
                For persistent anxiety, depression, severe fatigue, cognitive changes or sleep
                problems, medical evaluation is appropriate.
              </p>

              <h2>Prebiotics vs Probiotics vs Postbiotics for the Gut-Brain Axis</h2>
              <p>These three approaches address different parts of the gut ecosystem.</p>
              <div className="ar-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Approach</th>
                      <th>What are they?</th>
                      <th>Main role</th>
                      <th>Relationship with SCFAs</th>
                      <th>Key consideration</th>
                      <th>Gut-brain relevance</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        <strong>Prebiotics</strong>
                      </td>
                      <td>Substrates used by beneficial microbes.</td>
                      <td>Provide fuel for microbes.</td>
                      <td>Provide substrate for fermentation.</td>
                      <td>The ability of your microbes to ferment them.</td>
                      <td>Influence microbial activity.</td>
                    </tr>
                    <tr>
                      <td>
                        <strong>Probiotics</strong>
                      </td>
                      <td>Live microorganisms.</td>
                      <td>Introduce selected live microorganisms.</td>
                      <td>Some strains can produce metabolites.</td>
                      <td>Strain-specific effects.</td>
                      <td>May influence microbial and gut-brain pathways.</td>
                    </tr>
                    <tr>
                      <td>
                        <strong>Postbiotics</strong>
                      </td>
                      <td>Beneficial microbial compounds or preparations.</td>
                      <td>Provide or support biological effects associated with microbial products.</td>
                      <td>Can provide specific microbial metabolites.</td>
                      <td>Compound, formulation and delivery.</td>
                      <td>Focuses on microbial metabolites and their biological signalling.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p>The three aren&apos;t necessarily alternatives.</p>
              <p>
                A healthy gut ecosystem involves food, microbes and the compounds those microbes
                produce.
              </p>

              <h2>Why Third Biome Focuses on Postbiotics</h2>
              <p>
                The conventional gut-health conversation has often centered on adding live bacteria.
              </p>
              <p>But there is another question worth asking:</p>
              <p>What are those bacteria actually producing?</p>
              <p>
                This is where postbiotic research becomes relevant. Third Biome&apos;s approach
                focuses on microbial metabolites and their delivery, particularly butyrate. The
                underlying reasoning is straightforward.
              </p>
              <h3>Probiotic Approach</h3>
              <div className="ar-pathway">
                Live bacteria → Survive → Establish/interact → Ferment → Produce metabolites
              </div>
              <h3>Postbiotic Approach</h3>
              <div className="ar-pathway">
                Butyrate precursor → Targeted delivery → Release → Butyrate available in the colon
              </div>
              <p>
                This does not mean probiotics are ineffective or unnecessary. They address a
                different biological question. Third Biome&apos;s expert perspective is that if the
                objective is to increase butyrate availability in the colon, supplying a butyrate
                precursor directly is a different approach from supplying bacteria and relying on
                them to produce it.
              </p>
              <div className="ar-callout">
                In Third Biome&apos;s registered clinical trial <strong>CTRI/2025/09/094597</strong>,
                the reported endpoint was stool butyrate rather than symptom resolution. The
                supplied expert material reports a 74% increase in stool butyrate over 45 days in
                the GTB arm. That is evidence regarding butyrate delivery and availability not
                evidence that the product cures bloating, brain fog, anxiety or other symptoms. That
                distinction matters.
              </div>

              <h2>Common Myths About the Gut-Brain Axis</h2>
              {MYTHS.map(([myth, reality]) => (
                <div className="ar-myth-card" key={myth}>
                  <strong>{myth}</strong>
                  <span>{reality}</span>
                </div>
              ))}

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
