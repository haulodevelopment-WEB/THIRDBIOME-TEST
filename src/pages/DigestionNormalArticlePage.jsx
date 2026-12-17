import { lazy, Suspense, useEffect, useState } from 'react';
import Header from '../components/Header.jsx';
import SiteFooter from '../components/SiteFooter.jsx';
import logo from '../assets/images/Brand-LOGO.webp';
import coverImg from '../assets/images/journal/digestion-off-science.png';
import './article-page.css';

const TabbyChatWidget = lazy(() => import('../components/TabbyChatWidget.jsx'));

const FAQS = [
  [
    'What causes frequent bloating and digestive discomfort?',
    'Common possibilities include gas production, constipation, food intolerance, meal composition and changes in intestinal movement. Persistent symptoms can have other causes and may require medical assessment.',
  ],
  [
    'Can gut bacteria affect digestion?',
    'Yes. Gut microbes ferment certain dietary components and produce metabolites such as short-chain fatty acids. Their activity is one factor that interacts with digestion, although it does not explain every digestive symptom.',
  ],
  [
    'What do gut microbes produce?',
    'Depending on the microbes and available substrates, gut microbes can produce short-chain fatty acids, gases and other metabolites. The products vary with diet, microbial activity and conditions in the gut.',
  ],
  [
    'What is butyrate?',
    'Butyrate is a short-chain fatty acid produced by certain gut microbes during fermentation. It is an important energy source for colon cells and is studied for its role in the intestinal environment.',
  ],
  [
    'How is butyrate produced in the gut?',
    'Certain gut microbes ferment suitable substrates, including some dietary fibres and resistant starches, in the colon. This process can produce butyrate alongside other short-chain fatty acids and gases.',
  ],
  [
    'What foods help the body produce butyrate?',
    'Fibre-rich foods such as legumes, whole grains, vegetables, fruits and foods containing resistant starch can provide substrates for fermentation. The amount of butyrate produced varies between individuals.',
  ],
  [
    'Can fibre increase butyrate?',
    "Some fermentable fibres can support butyrate production, but the effect depends on the fibre, the person's microbiome and the gut environment. More fibre does not guarantee a particular butyrate level.",
  ],
  [
    'What causes changes in butyrate production?',
    'Dietary fibre type and amount, microbial composition, microbial activity, intestinal transit and the gut environment can all influence production.',
  ],
  [
    'Does low butyrate mean your gut is unhealthy?',
    'Not necessarily. Stool butyrate is not a direct measurement of total production or use by colon cells, and there is no universally established stool butyrate range that independently diagnoses gut health.',
  ],
  [
    'Can probiotics increase butyrate?',
    'Some microbial strains may influence fermentation pathways or interact with butyrate-producing microbes. However, effects are strain-specific and depend on the available substrates and the individual. A probiotic should not be assumed to increase butyrate without relevant evidence.',
  ],
  [
    'What is the difference between probiotics and postbiotics?',
    'Probiotics are live microorganisms that confer a health benefit when administered in adequate amounts. Postbiotics, under the ISAPP definition, are preparations of inanimate microorganisms and/or their components that confer a health benefit.',
  ],
  [
    'Why does butyrate delivery matter?',
    "Butyrate can be absorbed before reaching the colon. A supplement's formulation can influence where a butyrate-related compound becomes available, so dose alone does not establish colon delivery.",
  ],
  [
    "How does ThirdBiome's postbiotic approach work?",
    'ThirdBiome uses microencapsulated tributyrate, a butyrate-related compound formulated with a delivery approach intended to influence where it becomes available in the digestive tract. The rationale is distinct from supporting natural butyrate production through fibre. Product-specific delivery and clinical benefits should be assessed using relevant evidence.',
  ],
];

const MYTHS = [
  [
    'Myth 1: If I am bloated, I must have a microbiome problem.',
    'Reality: Bloating has multiple possible causes, including gas production, constipation, food intolerance and changes in gut movement. Symptoms alone cannot identify a microbiome problem.',
  ],
  [
    'Myth 2: More fibre always means more butyrate.',
    'Reality: Butyrate production depends on fibre type, substrate availability, microbial composition and microbial activity. Increasing fibre too quickly can also worsen symptoms in some people.',
  ],
  [
    'Myth 3: More butyrate on the label means more reaches my colon.',
    'Reality: The dose consumed and the amount available at the intended site are different measurements. Formulation and delivery characteristics matter.',
  ],
  [
    'Myth 4: Probiotics and postbiotics are the same thing.',
    'Reality: Probiotics provide selected live microorganisms. Postbiotics, under the ISAPP definition, are preparations of inanimate microorganisms and/or their components that confer a health benefit.',
  ],
  [
    'Myth 5: Increasing butyrate automatically fixes digestive symptoms.',
    'Reality: Butyrate has important biological functions, but a plausible mechanism does not prove that supplementation will resolve a particular symptom or condition.',
  ],
];

const CONNECTED = [
  ['Postbiotic Science', 'What postbiotics are and how GTB™ works.', '/science'],
  ['Clinical Evidence', 'Trial methodology, outcomes, and limitations.', '/evidence'],
  [
    'Scientific Publications',
    'Peer-reviewed papers and DOIs.',
    '/scientific-publications',
  ],
  ['Biome Balance', '500 mg GTB™ daily postbiotic.', '/products/biome-balance'],
];

export default function DigestionNormalArticlePage() {
  const [openFaq, setOpenFaq] = useState(0);

  useEffect(() => {
    const oldTitle = document.title;
    document.title = 'Why Is My Digestion Not Normal? | Third Biome Journal';
    return () => {
      document.title = oldTitle;
    };
  }, []);

  return (
    <div className="article-page">
      <Header />
      <main>
        <section className="ar-hero" id="article-top">
          <div className="ar-shell">
            <a className="ar-breadcrumb" href="/journal">
              ← Back to Journal
            </a>
            <div className="ar-meta-bar">
              <span className="ar-badge">Gut Health</span>
              <span>JayaVardhini · 19 October 2026 · 7 min read</span>
            </div>
            <h1>Why Is My Digestion Not Normal? Understanding Gut Bacteria, Fibre and Butyrate</h1>
            <div className="ar-hero-cover">
              <img
                src={coverImg}
                alt="Why Is My Digestion Not Normal? Understanding Gut Bacteria, Fibre and Butyrate"
              />
            </div>
          </div>
        </section>

        <section className="ar-body-section">
          <div className="ar-shell">
            <article className="ar-prose">
              <p>
                Bloating after meals, irregular bowel movements, excessive gas and persistent
                digestive discomfort can make it difficult to understand what is happening inside
                your gut. Sometimes, these symptoms appear even when you eat a balanced diet.
              </p>
              <p>
                One possible part of the explanation is the relationship between your diet, gut
                microbiome and the substances produced when gut microbes break down food.
              </p>
              <p>
                One such substance is butyrate, a short-chain fatty acid produced when certain gut
                microbes ferment dietary fibre. Butyrate is an important energy source for cells
                lining the colon and plays a role in maintaining the intestinal environment.
              </p>
              <p>
                However, digestive symptoms have many possible causes. Bloating or constipation
                alone cannot tell you whether your microbiome is imbalanced or your butyrate levels
                are low.
              </p>
              <p>
                Understanding how food, microbes and microbial metabolites interact can help explain
                why digestion varies from person to person—and what you can do to support it.
              </p>

              <h2>Why Does Your Digestion Feel Off?</h2>
              <p>
                Digestive discomfort can result from several factors, including dietary habits,
                fibre intake, food intolerances, gut movement, stress, medications and changes in
                the gut microbiome.
              </p>
              <p>
                Gut microbes help break down certain types of dietary fibre through a process called
                fermentation. This process produces short-chain fatty acids (SCFAs), including
                acetate, propionate and butyrate.
              </p>
              <p>
                Butyrate is particularly relevant to the colon because colon cells use it as an
                important energy source.
              </p>
              <p>
                Supporting a healthy gut environment generally involves eating a varied diet with
                appropriate amounts of fibre, staying hydrated, maintaining physical activity and
                paying attention to individual food tolerance.
              </p>
              <p>
                Butyrate is one part of this picture—not a complete explanation for every digestive
                symptom.
              </p>

              <h2>1. What Does It Mean When Your Gut Feels “Off”?</h2>
              <p>
                The phrase “my gut feels off” is not a medical diagnosis. It is a general way of
                describing changes in digestion or bowel habits.
              </p>
              <p>These changes may include:</p>
              <ul>
                <li>
                  <strong>Frequent bloating:</strong> Your abdomen feels full, tight or swollen.
                </li>
                <li>
                  <strong>Excessive gas:</strong> You experience more burping or passing gas than
                  usual.
                </li>
                <li>
                  <strong>Constipation:</strong> Bowel movements become less frequent or stools
                  become hard and difficult to pass.
                </li>
                <li>
                  <strong>Irregular bowel movements:</strong> Your stool frequency or consistency
                  changes.
                </li>
                <li>
                  <strong>Post-meal discomfort:</strong> You feel uncomfortably full or experience
                  digestive symptoms after eating.
                </li>
              </ul>
              <p>These symptoms can overlap, but they do not necessarily share the same cause.</p>
              <p>
                For example, bloating may be related to gas production, constipation, food
                intolerance or how the digestive tract moves. A change in bowel habits may also be
                influenced by fluid intake, medication, activity levels or an underlying condition.
              </p>
              <p>
                The gut microbiome is another factor worth understanding. The microbes living in
                your digestive tract interact with the food you eat and produce substances that
                influence the intestinal environment.
              </p>
              <p>
                The important question is not simply which bacteria are present, but what those
                microbes are doing and how their activity interacts with your body.
              </p>

              <h2>2. What Does Your Gut Microbiome Actually Do?</h2>
              <p>
                The gut microbiome refers to the community of microorganisms living in the digestive
                tract, including bacteria and other microbes.
              </p>
              <p>
                These microorganisms interact with dietary components that your own digestive
                enzymes cannot fully break down. Certain fibres and resistant starches, for example,
                can reach the colon, where microbes use them as substrates.
              </p>
              <p>This process is known as microbial fermentation.</p>
              <p>
                During fermentation, microbes convert these substrates into various products,
                including short-chain fatty acids and gases.
              </p>
              <p>
                The resulting compounds can influence several aspects of the intestinal environment,
                including the activity of colon cells and certain immune processes.
              </p>
              <p>A simplified pathway looks like this:</p>
              <div className="ar-pathway">
                Food and fermentable fibre → Gut microbes → Fermentation → Microbial metabolites →
                Effects on the intestinal environment
              </div>
              <p>
                This is why dietary fibre matters beyond its role in stool formation. Some fibres
                also provide substrates for microbial activity.
              </p>
              <p>
                However, different microbes use different substrates, and not all fibres produce the
                same fermentation pattern. The results also depend on the existing microbial
                community and conditions inside the gut.
              </p>
              <h3>Why microbial function matters</h3>
              <p>
                Two people can have different gut microbiomes and respond differently to the same
                food.
              </p>
              <p>
                Even the presence of a particular bacterial species does not guarantee that it is
                actively performing a specific function. Substrate availability, microbial activity
                and the surrounding environment all matter.
              </p>
              <p>
                For this reason, understanding gut health requires more than identifying which
                microbes are present. Researchers are also interested in the functions they perform
                and the metabolites they produce.
              </p>

              <h2>3. How Does Fermentation Influence Digestive Health?</h2>
              <h3>Fibre and fermentation</h3>
              <p>
                Dietary fibre includes a range of carbohydrates that are not fully digested in the
                small intestine. Some types reach the colon, where gut microbes can ferment them.
              </p>
              <p>
                The extent and pattern of fermentation depend on the type of fibre, the amount
                consumed, transit time and the microbial community.
              </p>
              <p>
                Fermentation can produce beneficial metabolites, but it can also generate gas. This
                helps explain why increasing fibre may improve bowel regularity for some people
                while temporarily worsening bloating for others.
              </p>
              <p>
                The response depends on the individual and the type and amount of fibre consumed.
              </p>
              <h3>What are short-chain fatty acids?</h3>
              <p>Three major short-chain fatty acids produced through microbial fermentation are:</p>
              <div className="ar-table-wrap">
                <table className="ar-table">
                  <thead>
                    <tr>
                      <th>Short-chain fatty acid</th>
                      <th>What to know</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Acetate</td>
                      <td>
                        A common product of microbial fermentation that participates in several
                        metabolic processes.
                      </td>
                    </tr>
                    <tr>
                      <td>Propionate</td>
                      <td>
                        A microbial metabolite involved in metabolic and signalling processes.
                      </td>
                    </tr>
                    <tr>
                      <td>Butyrate</td>
                      <td>
                        An important energy source for colon cells that also participates in
                        processes related to the intestinal barrier and cellular signalling.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p>
                These compounds are not simply waste products. They are part of the interaction
                between gut microbes and the human body.
              </p>
              <p>
                Their production, absorption and use depend on the intestinal environment. Their
                presence alone does not establish whether someone has healthy digestion.
              </p>
              <h3>How do microbial metabolites interact with the intestinal environment?</h3>
              <p>
                The colon is lined by epithelial cells that form a barrier between the intestinal
                contents and underlying tissues.
              </p>
              <p>
                Butyrate is an important energy source for many of these cells. Research also
                suggests that butyrate can influence barrier-related processes and immune
                signalling.
              </p>
              <p>
                These mechanisms are biologically important, but a mechanism observed in laboratory
                research does not automatically establish a clinical benefit for every person.
              </p>
              <p>
                Digestive health depends on multiple interacting factors, including intestinal
                movement, diet, microbial activity and the body&apos;s own physiological processes.
              </p>

              <h2>4. What Is Butyrate, and Why Does It Matter?</h2>
              <p>
                Butyrate is a short-chain fatty acid produced when certain gut microbes ferment
                suitable dietary substrates, including some forms of fibre and resistant starch.
              </p>
              <p>
                It is particularly important in the colon, where colonocytes—the cells lining the
                colon—use it as a major energy source.
              </p>
              <p>
                Butyrate is also studied for its role in maintaining the intestinal environment and
                influencing cellular signalling.
              </p>
              <p>Its production depends on several factors:</p>
              <ul>
                <li>The type and amount of fermentable fibre available.</li>
                <li>Which microbes are present.</li>
                <li>Whether those microbes are metabolically active.</li>
                <li>The time available for fermentation.</li>
                <li>Conditions within the gut.</li>
              </ul>
              <p>The basic pathway is:</p>
              <div className="ar-pathway">
                Dietary fibre and resistant starch → Microbial fermentation → Butyrate → Use by
                colon cells and other biological effects
              </div>
              <p>
                This relationship explains why researchers are interested in the connection between
                diet, microbial activity and butyrate.
              </p>
              <p>
                It does not mean that everyone with digestive discomfort needs more butyrate. Nor
                does it establish that increasing butyrate will necessarily resolve bloating,
                constipation or other symptoms.
              </p>

              <h2>5. What Happens When Butyrate Production Changes?</h2>
              <p>
                Butyrate production can vary between individuals and may change with diet, microbial
                activity and the intestinal environment.
              </p>
              <p>
                For example, a diet containing a limited range of fermentable substrates may support
                a different fermentation pattern from a varied diet containing legumes, whole grains,
                vegetables and other fibre-rich foods.
              </p>
              <p>
                However, a digestive symptom does not automatically indicate low butyrate
                production.
              </p>
              <p>
                Bloating can occur because of gas production, constipation, food intolerance or
                altered gut movement, among other reasons. These problems cannot be diagnosed by
                looking at symptoms alone.
              </p>
              <p>
                It is also important to distinguish butyrate production from butyrate measured in
                stool.
              </p>
              <p>
                Stool butyrate represents what remains in the stool after production, absorption, use
                and transit have all influenced the final amount. It is not a direct measurement of
                total butyrate production or the amount used by colon cells.
              </p>
              <p>
                There is no universally established clinical reference range for stool butyrate that
                can independently determine whether a person&apos;s gut is healthy.
              </p>
              <p>
                Consequently, stool butyrate should not be treated as a stand-alone gut-health score,
                and more is not automatically better.
              </p>

              <h2>6. Could Your Gut Microbiome Be Contributing to Digestive Discomfort?</h2>
              <p>
                The microbiome may contribute to digestive function, but its role differs depending
                on the symptom.
              </p>
              <h3>Bloating and excessive gas</h3>
              <p>
                Gut microbes can produce gas when they ferment certain carbohydrates. Some people
                experience more symptoms after eating particular foods because of differences in
                digestion, fermentation, sensitivity or intestinal movement.
              </p>
              <p>
                Foods such as onions, garlic, wheat, apples and legumes contain fermentable
                carbohydrates that may trigger symptoms in some individuals.
              </p>
              <p>
                These foods can still be nutritious. A food being healthy does not mean every person
                will tolerate it equally well.
              </p>
              <p>
                If bloating repeatedly follows particular foods, the type of food, portion size and
                timing may be useful clues. Broadly eliminating multiple food groups without
                guidance can unnecessarily restrict the diet.
              </p>
              <h3>Constipation and irregular bowel movements</h3>
              <p>
                Bowel regularity is influenced by several factors, including fibre intake, fluid
                intake, physical activity, medication and how quickly material moves through the
                digestive tract.
              </p>
              <p>
                Some fibres help retain water and add bulk to stool. Other fermentable fibres can
                influence microbial activity.
              </p>
              <p>
                Increasing fibre gradually may help some people, but the appropriate approach
                depends on the type of fibre and the person&apos;s symptoms. Rapid increases can
                worsen gas or bloating.
              </p>
              <p>Persistent constipation should not automatically be attributed to the microbiome.</p>
              <h3>Discomfort after meals</h3>
              <p>
                Post-meal discomfort may be associated with meal size, food composition, food
                intolerance, digestive movement or other gastrointestinal conditions.
              </p>
              <p>Fermentation may contribute in some cases, but it is not the only explanation.</p>
              <p>
                Keeping a short record of meals, symptoms and bowel habits may help identify patterns
                to discuss with a healthcare professional.
              </p>
              <div className="ar-callout">
                <strong>When to seek medical advice:</strong> Persistent or severe digestive
                symptoms, blood in the stool, unexplained weight loss, repeated vomiting, fever or
                significant abdominal pain warrant medical assessment. Sudden severe abdominal pain
                or substantial gastrointestinal bleeding requires urgent care.
              </div>

              <h2>7. What Can Affect the Gut Microbiome?</h2>
              <p>
                The gut microbiome is influenced by a combination of dietary, lifestyle,
                medication-related and individual factors. None of these factors causes microbiome
                dysfunction in every person.
              </p>
              <h3>Dietary factors</h3>
              <ul>
                <li>
                  <strong>Low fibre intake:</strong> May reduce the availability of substrates for
                  certain fermenting microbes.
                </li>
                <li>
                  <strong>Limited dietary diversity:</strong> Provides a narrower range of
                  substrates than a varied diet.
                </li>
                <li>
                  <strong>Highly processed dietary patterns:</strong> May contain less fibre when
                  they displace whole grains, legumes, fruits and vegetables.
                </li>
                <li>
                  <strong>Sudden dietary changes:</strong> Can change fermentation patterns and
                  temporarily affect gas production or bowel habits.
                </li>
              </ul>
              <h3>Lifestyle factors</h3>
              <ul>
                <li>
                  <strong>Sleep:</strong> Sleep patterns interact with several physiological
                  processes, although the effect on an individual&apos;s microbiome is not
                  straightforward.
                </li>
                <li>
                  <strong>Stress:</strong> Can influence gut–brain signalling and the perception of
                  digestive symptoms.
                </li>
                <li>
                  <strong>Physical activity:</strong> Can support general health and may help bowel
                  regularity in some people.
                </li>
              </ul>
              <h3>Medication and other factors</h3>
              <p>
                Antibiotics can alter microbial communities, although the nature and duration of
                changes vary. Other medications, intestinal transit time, underlying conditions and
                individual physiology can also influence the gut environment.
              </p>
              <p>
                The microbiome is only one part of digestive health. A change in symptoms does not,
                by itself, identify which factor is responsible.
              </p>

              <h2>8. How Can You Support Natural Butyrate Production?</h2>
              <p>
                The most practical starting point for supporting natural butyrate production is to
                provide suitable substrates for gut microbes through a varied diet, while
                considering individual tolerance.
              </p>
              <h3>Eat a variety of plant foods</h3>
              <p>
                Different plant foods contain different types of fibre and other fermentable
                carbohydrates. Useful options include:
              </p>
              <ul>
                <li>
                  <strong>Legumes:</strong> Lentils, chickpeas, beans and other dals.
                </li>
                <li>
                  <strong>Whole grains:</strong> Oats, barley, ragi, bajra and other whole-grain
                  foods.
                </li>
                <li>
                  <strong>Vegetables:</strong> Beans, okra, carrots and other vegetables you
                  tolerate.
                </li>
                <li>
                  <strong>Fruits:</strong> Whole fruits that fit your tolerance and dietary needs.
                </li>
                <li>
                  <strong>Resistant starch sources:</strong> Foods such as cooked and cooled rice
                  or potatoes can contain resistant starch. The amount varies with preparation and
                  storage.
                </li>
              </ul>
              <p>
                These foods do not all produce the same amount of butyrate. Their effects depend on
                the food, preparation, amount consumed and the person&apos;s microbiome.
              </p>
              <h3>Increase fibre gradually</h3>
              <p>
                If your current fibre intake is low, increasing it rapidly may cause more gas or
                bloating. A gradual increase can give you a better opportunity to assess tolerance.
                Adequate fluid intake is also important, particularly when increasing fibre.
              </p>
              <p>
                If a particular food consistently causes symptoms, consider the portion, preparation
                and frequency rather than assuming all fibre is unsuitable.
              </p>
              <h3>Focus on the overall pattern</h3>
              <p>
                A varied, balanced diet is generally more useful than trying to maximize one
                particular metabolite. The underlying pathway is:
              </p>
              <div className="ar-pathway">
                Fibre → Gut microbes → Fermentation → Short-chain fatty acids, including butyrate
              </div>
              <p>
                This pathway explains how dietary habits can support microbial metabolism. It does
                not guarantee a specific butyrate level or a particular clinical outcome.
              </p>

              <h2>9. What If You Want to Support Butyrate Directly?</h2>
              <p>
                Supporting natural butyrate production and taking a butyrate-related supplement are
                two different approaches.
              </p>
              <div className="ar-table-wrap">
                <table className="ar-table">
                  <thead>
                    <tr>
                      <th>Approach</th>
                      <th>How it works</th>
                      <th>Main consideration</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Dietary fibre</td>
                      <td>Provides substrates that microbes can ferment.</td>
                      <td>Production depends on the fibre and the person&apos;s microbial activity.</td>
                    </tr>
                    <tr>
                      <td>Butyrate-related supplementation</td>
                      <td>Provides butyrate or a compound designed to release or supply it.</td>
                      <td>The formulation affects where the compound becomes available.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p>
                With a supplement, the amount listed on the label is not necessarily the amount that
                reaches the colon. The compound&apos;s chemical form, digestion, absorption and
                delivery system can all influence where it becomes available.
              </p>
              <p>
                This is why evaluating a butyrate supplement requires more than comparing the dose
                printed on the packaging.
              </p>
              <p>
                It is also important to distinguish a proposed mechanism from evidence that a
                supplement improves a specific symptom or condition in clinical studies.
              </p>

              <h2>10. Why Does Butyrate Delivery Matter?</h2>
              <p>
                Butyrate can be absorbed in the digestive tract before reaching the colon. As a
                result, the amount consumed orally does not necessarily equal the amount that
                becomes available in the colon.
              </p>
              <p>
                Different formulations are designed with different delivery characteristics. Some
                use butyrate salts, while others use compounds such as tributyrin, which can release
                butyrate through digestion.
              </p>
              <p>
                Microencapsulation uses a protective coating intended to influence how a compound
                behaves as it moves through the digestive tract.
              </p>
              <p>
                However, the presence of a coating does not, by itself, prove that a formulation
                delivers a particular amount of butyrate to the colon. That question requires
                formulation-specific evidence.
              </p>
              <p>When evaluating a product, consider:</p>
              <ul>
                <li>What compound does it contain?</li>
                <li>How is the compound formulated?</li>
                <li>What evidence supports its intended delivery?</li>
                <li>What outcomes were measured in human studies?</li>
                <li>Were the studies controlled, adequately described and published?</li>
              </ul>

              <h2>11. Fibre, Probiotics and Postbiotics: What Is the Difference?</h2>
              <p>These approaches are related to gut health, but they are not interchangeable.</p>
              <div className="ar-table-wrap">
                <table className="ar-table">
                  <thead>
                    <tr>
                      <th>Approach</th>
                      <th>What it provides</th>
                      <th>Primary role</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td>Dietary fibre</td>
                      <td>Fibrous components of food</td>
                      <td>
                        Supports bowel function; some types provide substrates for microbial
                        fermentation.
                      </td>
                    </tr>
                    <tr>
                      <td>Prebiotics</td>
                      <td>
                        Substrates selectively used by host microorganisms to confer a health benefit
                      </td>
                      <td>
                        Supports particular microbial activities or groups under suitable
                        conditions.
                      </td>
                    </tr>
                    <tr>
                      <td>Probiotics</td>
                      <td>
                        Live microorganisms that confer a health benefit when administered in
                        adequate amounts
                      </td>
                      <td>
                        Provides selected live microbes; effects depend on the strain and intended
                        use.
                      </td>
                    </tr>
                    <tr>
                      <td>Postbiotics</td>
                      <td>
                        A preparation of inanimate microorganisms and/or their components that
                        confers a health benefit
                      </td>
                      <td>
                        Provides a defined preparation that does not rely on administering live
                        microorganisms.
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <p>
                The scientific definition of a postbiotic is specific. Under the International
                Scientific Association for Probiotics and Prebiotics (ISAPP) consensus definition,
                purified metabolites such as butyrate alone do not qualify as postbiotics, although
                commercial terminology may sometimes be broader.
              </p>
              <p>
                These approaches also differ in the evidence needed to support their use. A benefit
                demonstrated for one fibre, probiotic strain or postbiotic preparation should not
                automatically be applied to another.
              </p>

              <h2>12. Where Does ThirdBiome Fit?</h2>
              <p>ThirdBiome focuses on a butyrate-related approach using microencapsulated tributyrate.</p>
              <p>
                The rationale is based on the biological role of butyrate and the challenge of
                making a butyrate-related compound available at the intended site in the digestive
                tract.
              </p>
              <p>
                This is different from increasing natural butyrate production through dietary fibre.
                Fibre relies on microbial fermentation, while a tributyrate formulation is designed
                to supply a butyrate-related compound through a specific delivery approach.
              </p>
              <h3>What does the clinical evidence show?</h3>
              <p>
                The evidence should be interpreted according to the study design, measurements and
                limitations—not just a reported percentage change.
              </p>
              <p>
                The expert-provided study information describes a registered, six-week, randomized,
                double-blind, three-arm study involving 30 adults with functional gastrointestinal
                disorders. The study was registered as CTRI/2025/09/094597.
              </p>
              <p>According to the supplied expert account:</p>
              <ul>
                <li>All 30 participants completed the study.</li>
                <li>The study did not include a placebo arm.</li>
                <li>
                  The analysis focused on changes within each group rather than establishing a clear
                  between-group treatment effect.
                </li>
                <li>
                  Stool SCFAs were assessed categorically, rather than as quantitative
                  concentrations.
                </li>
                <li>
                  The study was described as unpublished and not peer-reviewed at the time of the
                  expert review.
                </li>
                <li>
                  Liver enzymes increased in the tributyrate-only arm but remained within the
                  laboratory reference range; no clinical event was reported in the account.
                </li>
              </ul>
              <p>
                These limitations matter. Categorical stool measurements cannot establish the amount
                of butyrate delivered to the colon, and a within-group change does not establish
                that a product outperformed placebo or another intervention.
              </p>
              <p>
                For these reasons, the study information should not be used to claim a confirmed 74%
                increase in stool butyrate concentration or to establish that the product treats
                bloating, constipation or other digestive symptoms.
              </p>
              <p>
                The findings may inform further research into the formulation and its effects, but
                they do not establish clinical efficacy for every person with digestive discomfort.
              </p>
              <p>
                Before publication, the study details and any numerical claims should be checked
                against the clinical trial registry and the final study report.
              </p>
              <p>
                You can review ThirdBiome&apos;s available evidence here:{' '}
                <a className="ar-inline-link" href="/evidence">
                  ThirdBiome Evidence
                </a>
                .
              </p>

              <h2>13. Common Misconceptions About Gut Health and Butyrate</h2>
              <div className="ar-myths">
                {MYTHS.map(([myth, reality]) => (
                  <div className="ar-myth-card" key={myth}>
                    <strong>{myth}</strong>
                    <p>{reality}</p>
                  </div>
                ))}
              </div>

              <h2>Frequently Asked Questions</h2>
              <div className="ar-faq-list">
                {FAQS.map(([q, a], idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div className="ar-faq-item" key={q}>
                      <button
                        type="button"
                        className="ar-faq-btn"
                        aria-expanded={isOpen}
                        onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                      >
                        <span>{q}</span>
                        <span>{isOpen ? '−' : '+'}</span>
                      </button>
                      {isOpen && <div className="ar-faq-body">{a}</div>}
                    </div>
                  );
                })}
              </div>

              <div className="ar-actions-bar">
                <a className="ar-btn-primary" href="/products/biome-balance">
                  Shop Biome Balance →
                </a>
                <a className="ar-btn-secondary" href="/journal">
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
                  <p className="ar-kicker">Summary · Article takeaways</p>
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
