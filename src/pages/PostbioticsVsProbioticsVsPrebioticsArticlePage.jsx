import { lazy, Suspense, useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import logo from '../assets/images/Brand-LOGO.webp';
import coverImg from '../assets/images/journal/complete-guide-postbiotics.png';
import './article-page.css';

const TabbyChatWidget = lazy(() => import('../components/TabbyChatWidget.jsx'));

const FAQS = [
  [
    'Q. Are postbiotics better than probiotics?',
    'Not necessarily. Postbiotics and probiotics serve different purposes and are being studied for different biological functions. The most appropriate approach depends on individual health goals and clinical context.',
  ],
  [
    'Q. Can I take prebiotics, probiotics and postbiotics together?',
    'Yes. They naturally complement one another as different parts of the gut ecosystem.',
  ],
  [
    'Q. What does butyrate do?',
    'Butyrate is a short-chain fatty acid produced during microbial fermentation. It serves as an important energy source for colon cells and plays a role in maintaining gut barrier function and microbial communication.',
  ],
  [
    "Q. Why don't probiotics work the same way for everyone?",
    "Every person's microbiome is unique. Diet, microbial diversity, stress, medication use and existing gut conditions can all influence how probiotics interact with the body.",
  ],
  [
    'Q. Can healthy people benefit from supporting their gut microbiome?',
    'Yes. A balanced diet rich in diverse plant foods, regular movement, quality sleep and stress management all contribute to maintaining a healthy gut ecosystem.',
  ],
  [
    'Q. Are fermented foods the same as probiotics?',
    'No. Many fermented foods contain beneficial microorganisms, but not every fermented food meets the scientific definition of a probiotic.',
  ],
  [
    'Q. Do I need supplements if I eat a healthy diet?',
    'Not always. For many people, a varied, fibre-rich diet provides an excellent foundation for supporting gut health. Supplement choices should be individualized and discussed with a qualified healthcare professional when appropriate.',
  ],
  [
    'Q. Is gut health only about digestion?',
    'No. The gut microbiome interacts with immune function, metabolism, gut barrier integrity and gut-brain communication, making it an active area of research across multiple aspects of health.',
  ],
];

const MYTHS = [
  [
    'Myth: More probiotics always mean better gut health.',
    'Reality: Effectiveness depends on strain, gut environment and individual biology.',
  ],
  [
    'Myth: Prebiotics, probiotics and postbiotics all do the same thing.',
    'Reality: They perform different roles within the gut ecosystem.',
  ],
  [
    'Myth: All fermented foods are probiotics.',
    'Reality: Many fermented foods contain beneficial microorganisms, but not every fermented food meets the scientific definition of a probiotic.',
  ],
  [
    'Myth: Postbiotics are simply “dead probiotics.”',
    'Reality: Postbiotics include beneficial microbial preparations and bioactive compounds that interact with the body.',
  ],
  [
    'Myth: Gut health depends on one supplement.',
    'Reality: Diet, sleep, stress, movement and microbial diversity all contribute to a healthy gut ecosystem.',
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

export default function PostbioticsVsProbioticsVsPrebioticsArticlePage() {
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    document.title =
      'Postbiotics vs Probiotics vs Prebiotics: What’s the Difference and Which One Does Your Gut Actually Need? | Third Biome Journal';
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
              <span>11 March 2026</span>
              <span>·</span>
              <span>9 min read</span>
            </div>
            <h1>
              Postbiotics vs Probiotics vs Prebiotics: What’s the Difference and Which One Does Your
              Gut Actually Need?
            </h1>
            <div className="ar-hero-cover">
              <img
                src={coverImg}
                alt="Postbiotics vs Probiotics vs Prebiotics: What's the Difference and Which One Does Your Gut Actually Need?"
              />
            </div>
          </div>
        </section>

        <section className="ar-body-section">
          <div className="ar-shell">
            <article className="ar-prose">
              <p>
                You’ve probably heard of probiotics. You may also have heard about prebiotics and,
                more recently, postbiotics.
              </p>
              <p>But what is the actual difference between them?</p>
              <p>
                Do you need to choose between prebiotics, probiotics and postbiotics? Can you take
                them together? And what does butyrate, one of the most studied postbiotic compounds,
                actually do inside your gut?
              </p>
              <p>
                The answer starts with understanding that your gut is not simply a collection of
                “good” and “bad” bacteria. It is a complex ecosystem where dietary fibre, gut
                microbes, microbial compounds and your body continuously interact.
              </p>
              <div className="ar-callout">
                <strong>A useful way to think about it is like gardening:</strong>
                <br />
                Prebiotics are the fertilizer. Probiotics are the plants. Postbiotics are the
                flowers and fruit produced by a healthy garden. Each has a different role, and they
                are not necessarily competitors.
              </div>

              <h2>What Is the Difference Between Prebiotics, Probiotics and Postbiotics?</h2>
              <p>The simplest distinction is:</p>
              <p>
                Prebiotics nourish beneficial microbes. Probiotics introduce live microorganisms.
                Postbiotics provide beneficial microbial compounds or preparations that interact with
                the body.
              </p>

              <h3>Prebiotics</h3>
              <p>
                Prebiotics are specialized, primarily dietary fibres that are selectively utilized
                by beneficial microorganisms already living in the gut. They are not fully digested
                in the small intestine. Instead, they reach the colon, where gut microbes ferment
                them and produce beneficial metabolites.
              </p>
              <p>Common prebiotics include:</p>
              <ul>
                <li>Inulin</li>
                <li>Fructo-oligosaccharides (FOS)</li>
                <li>Galacto-oligosaccharides (GOS)</li>
                <li>Resistant starch</li>
              </ul>
              <p>
                Prebiotic-rich foods include garlic, onion, chicory root, bananas, oats, apples,
                asparagus and legumes.
              </p>

              <h3>Probiotics</h3>
              <p>
                Probiotics are live microorganisms that, when consumed in adequate amounts, may
                provide health benefits to the host. They can be found in foods such as:
              </p>
              <ul>
                <li>Yogurt with live cultures</li>
                <li>Kefir</li>
                <li>Kimchi</li>
                <li>Sauerkraut</li>
                <li>Fermented vegetables</li>
              </ul>
              <p>
                Probiotic supplements may contain strains from genera such as Lactobacillus,
                Bifidobacterium and Saccharomyces. Importantly, probiotics are strain-specific.
                Evidence for one strain cannot automatically be applied to another strain.
              </p>

              <h3>Postbiotics</h3>
              <p>
                Postbiotics are beneficial microbial compounds or inactivated microbial preparations
                that interact with the body. They can include:
              </p>
              <ul>
                <li>Short-chain fatty acids such as butyrate, acetate and propionate</li>
                <li>Cell wall components</li>
                <li>Peptides</li>
                <li>Enzymes</li>
                <li>Other bioactive microbial molecules</li>
              </ul>
              <p>
                Rather than introducing new bacteria, postbiotics focus on the compounds and
                biological signals associated with microbial activity.
              </p>

              <h3>Prebiotics vs Probiotics vs Postbiotics: A Simple Comparison</h3>
              <div className="ar-table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Feature</th>
                      <th>Prebiotics</th>
                      <th>Probiotics</th>
                      <th>Postbiotics</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>
                        <strong>What are they?</strong>
                      </td>
                      <td>Non-digestible compounds that feed beneficial microbes</td>
                      <td>Live beneficial microorganisms</td>
                      <td>Beneficial microbial compounds or inactivated microbial preparations</td>
                    </tr>
                    <tr>
                      <td>
                        <strong>Primary role</strong>
                      </td>
                      <td>Nourish gut bacteria</td>
                      <td>Introduce beneficial microbes</td>
                      <td>Support communication between microbes and the body</td>
                    </tr>
                    <tr>
                      <td>
                        <strong>Live organisms?</strong>
                      </td>
                      <td>No</td>
                      <td>Yes</td>
                      <td>No</td>
                    </tr>
                    <tr>
                      <td>
                        <strong>Stability</strong>
                      </td>
                      <td>Generally high</td>
                      <td>Sensitive to heat, moisture and stomach acid</td>
                      <td>Generally more stable</td>
                    </tr>
                    <tr>
                      <td>
                        <strong>Common sources</strong>
                      </td>
                      <td>Garlic, onion, oats, banana, legumes</td>
                      <td>Yogurt, kefir, kimchi and fermented foods</td>
                      <td>Fermented foods, aged dairy and specialized formulations</td>
                    </tr>
                    <tr>
                      <td>
                        <strong>Best known for</strong>
                      </td>
                      <td>Supporting microbial growth</td>
                      <td>Supporting microbial diversity</td>
                      <td>Supporting gut barrier function and microbial signaling</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p>
                The key point is that prebiotics, probiotics and postbiotics perform different
                functions within the same gut ecosystem.
              </p>

              <h2>Understanding the Gut Health Ecosystem</h2>
              <p>
                One of the biggest misconceptions about gut health is that it depends on taking a
                single “good bacteria” supplement. In reality, your gut functions as a complete
                ecosystem. Every stage depends on the one before it.
              </p>
              <p>
                Dietary fibre provides fuel for gut microbes. Those microbes ferment the fibre and
                produce metabolites. Some of these metabolites interact with gut cells and
                contribute to normal physiological functions.
              </p>
              <p>
                Without enough prebiotic fibre, beneficial microbes may have less fuel. Without a
                healthy microbial community, fewer beneficial compounds may be produced. This is why
                modern gut health research increasingly looks at the entire ecosystem rather than
                one ingredient alone.
              </p>
              <p>
                The important question is not simply “Which bacteria do I have?” but also “What are
                those microbes producing, and how are those compounds interacting with my body?”
              </p>

              <h2>What Are Prebiotics?</h2>
              <p>
                Prebiotics are compounds, primarily dietary fibres, that nourish beneficial
                microorganisms already living in your gut. Unlike most carbohydrates, they are not
                completely digested in the small intestine. Instead, they reach the colon, where gut
                microbes ferment them. This fermentation produces a variety of compounds that
                contribute to normal gut function and microbial balance.
              </p>

              <h3>Common Types of Prebiotics</h3>
              <ul>
                <li>Inulin</li>
                <li>Fructo-oligosaccharides (FOS)</li>
                <li>Galacto-oligosaccharides (GOS)</li>
                <li>Resistant starch</li>
              </ul>
              <p>
                You can also support prebiotic intake through everyday foods such as garlic, onion,
                chicory root, banana, oats, apples, asparagus and legumes.
              </p>

              <h3>How Do Prebiotics Work?</h3>
              <p>
                Think of prebiotics as food for your gut microbes. When beneficial bacteria ferment
                these fibres, they generate compounds that contribute to normal gut function and
                microbial balance. This helps explain why dietary diversity is consistently
                associated with a healthier microbiome.
              </p>

              <h3>Potential Benefits of Prebiotics</h3>
              <ul>
                <li>Support beneficial gut bacteria</li>
                <li>Increase production of short-chain fatty acids</li>
                <li>Improve bowel regularity</li>
                <li>Promote microbial diversity</li>
                <li>Support overall digestive wellness</li>
              </ul>
              <p>
                However, responses vary between individuals depending on diet, lifestyle and the
                existing composition of the gut microbiome. Prebiotics do not add bacteria to your
                gut. They help nourish beneficial microbes that are already there.
              </p>

              <h2>What Are Probiotics?</h2>
              <p>
                Probiotics are live microorganisms that, when consumed in adequate amounts, may
                provide health benefits. They can be found naturally in fermented foods and are also
                available as dietary supplements containing carefully selected microbial strains.
              </p>

              <h3>How Do Probiotics Work?</h3>
              <p>
                Probiotics do not necessarily permanently change your microbiome. Instead, they
                interact with the existing microbial community. Researchers believe probiotics may:
              </p>
              <ul>
                <li>Compete with undesirable microbes</li>
                <li>Produce beneficial compounds</li>
                <li>Support gut barrier function</li>
                <li>Interact with immune cells</li>
                <li>Influence microbial balance</li>
              </ul>
              <p>
                However, their effects are highly strain-specific. That means a result observed with
                one probiotic strain cannot automatically be assumed for another strain.
              </p>

              <h3>Why Doesn’t the Highest CFU Always Mean Better?</h3>
              <p>
                CFU stands for colony-forming units, a measurement commonly used to describe the
                number of viable microorganisms in a probiotic product. It is easy to assume that a
                higher CFU number automatically means a better probiotic. The science is more
                complicated.
              </p>
              <p>
                The quality and selection of the strain, the condition of the gut environment,
                individual microbial diversity and personal biology can all influence how someone
                responds. In other words: more bacteria does not automatically mean better results.
                The source material emphasizes that quality can be more important than quantity.
              </p>
              <div className="ar-callout">
                <strong>
                  Expert insight — Dr. Ari, MD, Clinical Pharmacology, Chief Medical &amp;
                  Scientific Advisor, Third Biome:
                </strong>{' '}
                Much of the communication between the microbiome and the body occurs through the
                beneficial compounds microbes produce after interacting with their environment. This
                shift in scientific thinking is one reason researchers are paying increasing
                attention to microbial metabolites and postbiotics.
              </div>

              <h2>What Are Postbiotics?</h2>
              <p>
                While prebiotics feed microbes and probiotics introduce live microorganisms,
                postbiotics focus on beneficial compounds or microbial preparations that interact
                with your body. These may include:
              </p>
              <ul>
                <li>Short-chain fatty acids (SCFAs): Butyrate, Acetate, Propionate</li>
                <li>Cell wall components</li>
                <li>Peptides</li>
                <li>Enzymes</li>
                <li>Other bioactive microbial molecules</li>
              </ul>
              <p>
                Postbiotics therefore shift the focus from simply introducing bacteria to
                understanding the biological compounds and signals produced through microbial
                activity.
              </p>

              <h3>Why Are Postbiotics Different?</h3>
              <p>
                Imagine two people eating exactly the same high-fibre diet. One person may have a
                diverse and healthy microbial community capable of producing abundant beneficial
                metabolites. Another person may produce fewer of those compounds because of
                differences in diet, lifestyle, stress, antibiotic exposure or microbial balance.
              </p>
              <p>
                This illustrates an important principle: gut health depends not only on which
                microbes are present, but also on what those microbes produce. Modern gut health
                research is increasingly exploring these microbial products and how they interact
                with the body.
              </p>

              <h2>The Gut Works Through Communication</h2>
              <p>
                Your gut microbes do not function as isolated bacteria. They continuously interact
                with your body through biological signals and metabolites. One important example is
                butyrate, a short-chain fatty acid produced through microbial fermentation.
              </p>
              <div className="ar-pathway">
                Prebiotic fibre → Gut microbes → Fermentation → Butyrate → Gut cells → Gut barrier
                support
              </div>
              <p>
                This relationship is illustrated in the gut communication diagram in the supplied
                source material.
              </p>

              <h2>Butyrate: One of the Most Studied Postbiotics</h2>
              <p>
                Among microbial metabolites, butyrate has received significant scientific attention.
                Butyrate is a short-chain fatty acid produced when gut microbes ferment certain
                dietary fibres. It serves as an important energy source for colon cells and plays a
                role in maintaining intestinal barrier integrity.
              </p>
              <p>Current research suggests butyrate is involved in:</p>
              <ul>
                <li>Supporting gut barrier function</li>
                <li>Maintaining cellular energy in the colon</li>
                <li>Modulating immune responses</li>
                <li>Supporting microbial balance</li>
                <li>Participating in gut-brain communication</li>
              </ul>
              <p>
                Rather than functioning like a medication, butyrate is a naturally occurring
                microbial metabolite and signaling molecule.
              </p>

              <h3>Why Does Butyrate Matter?</h3>
              <p>
                Healthy colon cells rely heavily on butyrate as an energy source. When microbial
                diversity decreases or fibre fermentation is impaired, production of beneficial
                metabolites may also decline. This has led researchers to ask a broader question: are
                gut cells receiving the energy and biological signals they need to function
                properly?
              </p>

              <h2>Why Do Probiotics Sometimes Not Work the Same Way for Everyone?</h2>
              <p>
                There is no single probiotic experience that applies to everyone. Several factors
                can influence probiotic effectiveness:
              </p>
              <ul>
                <li>
                  <strong>1. Stomach Acid:</strong> Because probiotics contain live microorganisms,
                  they must survive the digestive environment before reaching the intestine. Not
                  every strain successfully completes this journey.
                </li>
                <li>
                  <strong>2. Existing Microbiome:</strong> Every person&apos;s microbiome is
                  different. A strain that performs well in one individual may behave differently in
                  another.
                </li>
                <li>
                  <strong>3. Diet Matters:</strong> Beneficial bacteria require appropriate
                  nutrients. A diet low in fibre provides fewer resources for microbial fermentation
                  and growth.
                </li>
                <li>
                  <strong>4. The Gut Environment Matters:</strong> Stress, antibiotics, sleep
                  deprivation, illness and dietary patterns can all influence microbial balance.
                  Simply adding more bacteria does not necessarily address every factor affecting
                  the gut environment.
                </li>
              </ul>

              <h2>Why Are Researchers Talking More About Postbiotics?</h2>
              <p>
                The conversation around gut health is expanding beyond simply adding more live
                bacteria. Researchers are increasingly studying microbial metabolites, cellular
                communication, gut barrier integrity, immune signaling, and metabolic regulation.
              </p>
              <ul>
                <li>
                  <strong>Better Understanding of the Microbiome:</strong> Scientists increasingly
                  recognize that some benefits associated with healthy gut bacteria may come from
                  the compounds those microbes produce, rather than only from their physical
                  presence.
                </li>
                <li>
                  <strong>Greater Stability:</strong> Unlike live bacteria, postbiotic compounds
                  are generally more stable during storage and manufacturing, which can make them
                  easier to formulate consistently.
                </li>
                <li>
                  <strong>Greater Focus on Mechanism:</strong> Modern microbiome research is
                  increasingly asking how the microbiome communicates with the body, studying
                  microbial signaling molecules and their interaction with gut cells, immune cells,
                  metabolism and gut barrier function.
                </li>
                <li>
                  <strong>Precision Nutrition:</strong> Nutrition science is gradually moving toward
                  more targeted biological mechanisms rather than relying only on broad
                  recommendations. This has increased interest in microbial metabolites and their
                  role in normal physiological functions.
                </li>
              </ul>

              <h2>Prebiotics vs Probiotics vs Postbiotics: Myths vs Reality</h2>
              {MYTHS.map(([myth, reality]) => (
                <div className="ar-myth-card" key={myth}>
                  <strong>{myth}</strong>
                  <span>{reality}</span>
                </div>
              ))}

              <h2>Which One Should You Choose: Prebiotic, Probiotic or Postbiotic?</h2>
              <p>
                This is one of the most common questions in gut health. The answer is: they are not
                necessarily competitors. They play different roles. Your individual choice depends
                on your diet, lifestyle, gut health and personal needs.
              </p>
              <ul>
                <li>
                  <strong>
                    If your goal is to eat more fibre and support your existing microbiome:
                  </strong>{' '}
                  Consider learning more about prebiotics. Prebiotics provide nourishment for
                  beneficial microbes already living in your gut.
                </li>
                <li>
                  <strong>If your goal is to support microbial diversity:</strong> Consider learning
                  more about probiotics. Probiotics introduce carefully selected live microorganisms
                  that may help maintain microbial balance.
                </li>
                <li>
                  <strong>
                    If your goal is to support gut barrier function and microbial signaling:
                  </strong>{' '}
                  Consider learning more about postbiotics. Postbiotics focus on beneficial
                  microbial compounds and cellular communication.
                </li>
                <li>
                  <strong>If your goal is long-term digestive wellness:</strong> Think beyond a
                  single ingredient. A combined ecosystem approach considers diet, lifestyle and
                  appropriate forms of microbial support together.
                </li>
              </ul>

              <h2>Can You Take Prebiotics, Probiotics and Postbiotics Together?</h2>
              <p>
                Yes. They naturally exist as different parts of the same biological process.
                Prebiotics provide fuel. Probiotics introduce selected live microorganisms. Microbial
                activity can produce postbiotic compounds. The three therefore represent different
                stages and functions within the broader gut ecosystem rather than three mutually
                exclusive choices.
              </p>

              <h2>Food First, Supplements Second</h2>
              <p>
                For most healthy individuals, everyday habits remain the foundation of gut health.
                Prioritize:
              </p>
              <ul>
                <li>Eating a diverse range of plant foods</li>
                <li>Including naturally fermented foods when appropriate</li>
                <li>Getting enough dietary fibre</li>
                <li>Staying physically active</li>
                <li>Managing stress</li>
                <li>Prioritizing sleep</li>
                <li>Staying hydrated</li>
              </ul>
              <p>Supplements should complement, not replace, a healthy lifestyle.</p>

              <h2>Looking Beyond Live Bacteria</h2>
              <p>
                Much of the gut health industry has historically focused on adding more live
                microorganisms. Probiotics continue to have an important place in nutrition and
                microbiome research. But modern research is expanding the conversation. Scientists
                are increasingly studying what microbes produce and how those microbial signals
                interact with the body, including short-chain fatty acids, cellular communication,
                gut barrier integrity, immune signaling, and metabolic regulation.
              </p>

              <h2>The Future of Gut Health Is Precision, Not Quantity</h2>
              <p>
                One of the biggest changes in microbiome research is the move away from the idea
                that simply adding more bacteria automatically produces better outcomes. Researchers
                increasingly recognize that:
              </p>
              <ul>
                <li>Every microbiome is unique.</li>
                <li>Different people respond differently to the same intervention.</li>
                <li>Diet, sleep, stress and lifestyle influence microbial activity.</li>
                <li>
                  The beneficial compounds microbes produce may be just as important as the microbes
                  themselves.
                </li>
              </ul>
              <p>
                The future of gut health is becoming more personalized, mechanism-driven and
                evidence-based.
              </p>

              <h2>A Practical Daily Gut Health Checklist</h2>
              <p>
                Small habits practiced consistently can be more meaningful than relying on
                occasional interventions.
              </p>
              <div className="ar-callout">
                <strong>Daily Gut Health Checklist</strong>
                <ul>
                  <li>Eat 25–30 different plant foods each week</li>
                  <li>Include fibre-rich foods in every meal</li>
                  <li>Stay physically active</li>
                  <li>Prioritize 7–9 hours of sleep</li>
                  <li>Reduce ultra-processed food intake</li>
                  <li>Stay hydrated</li>
                  <li>Spend time managing stress</li>
                  <li>Support microbial diversity through a varied diet</li>
                </ul>
                Gut health is built through everyday choices, not overnight solutions.
              </div>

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
