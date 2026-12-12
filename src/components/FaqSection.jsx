import { memo, useState, useCallback } from 'react';
import { ArrowRightIcon } from './ArrowIcon.jsx';
import tabbyFaceImg from '../assets/images/tabby-face.webp';
import capsuleBallImg from '../assets/images/capsule-green-ball.webp';
import './faq-section.css';

const FAQ_ITEMS = [
  {
    q: 'How is Biome Balance different from a probiotic?',
    a: 'Biome Balance contains a GTB™ formulation designed to provide a source of butyrate. Probiotic products contain live microorganisms. Explore the comparison to understand their different approaches.',
  },
  {
    q: 'Where can I read the research?',
    a: 'Visit the evidence overview and scientific-publication library for study details, research references and the limitations of the available evidence.',
  },
  {
    q: 'How should I take it?',
    a: 'Follow the directions on your pack. If you need help understanding them, contact the Third Biome team before starting.',
  },
  {
    q: 'How should I store it?',
    a: 'Check the storage instructions on your pack and follow them throughout use.',
  },
  {
    q: 'Can I take it alongside medicines or other supplements?',
    a: 'Ask your healthcare professional about your particular medicines and supplements. Suitability depends on your individual circumstances.',
  },
  {
    q: 'Where can I get help with an order?',
    a: 'Contact the support team for help with delivery, order updates or questions about your purchase.',
  },
];

function FaqSection() {
  const [openIndex, setOpenIndex] = useState(0);

  const toggleItem = useCallback((idx) => {
    setOpenIndex((prev) => (prev === idx ? null : idx));
  }, []);

  const handleAskTabby = useCallback(() => {
    window.dispatchEvent(new CustomEvent('open-tabby-chat'));
  }, []);

  return (
    <section className="faq-section" id="faq" aria-labelledby="faq-title">
      <div className="faq-inner">
        <div className="faq-intro">
          <div className="faq-intro-top">
            <p className="section-kicker">14 / BEFORE YOU START</p>
            <h2 id="faq-title">
              A few things worth
              <br />
              knowing before
              <br />
              you start.
            </h2>
            <p className="faq-supporting">
              Clear answers about the product, its research, and your next step.
            </p>
          </div>

          <div className="faq-helper-card">
            <div className="faq-helper-top">
              <span className="faq-tabby-badge" aria-hidden="true">
                <span className="faq-tabby-peek">
                  <img src={tabbyFaceImg} alt="" />
                </span>
              </span>
              <div>
                <span className="faq-helper-eyebrow">GUIDED SUPPORT</span>
                <p className="faq-footer-prompt">Still have a question?</p>
              </div>
            </div>
            <div className="faq-footer-actions">
              <button type="button" className="faq-ask-btn" onClick={handleAskTabby}>
                Ask Tabby
              </button>
              <a
                className="faq-contact-link"
                href="https://thirdbiome.com/contact"
                target="_blank"
                rel="noopener noreferrer"
              >
                Contact the team <span aria-hidden="true"><ArrowRightIcon /></span>
              </a>
            </div>
          </div>
        </div>

        <div className="faq-main">
          <div className="faq-accordion" role="region" aria-label="Frequently asked questions">
            {FAQ_ITEMS.map((item, idx) => {
              const isOpen = openIndex === idx;
              const num = String(idx + 1).padStart(2, '0');
              return (
                <div className={`faq-item${isOpen ? ' is-open' : ''}`} key={item.q}>
                  <button
                    type="button"
                    className="faq-trigger"
                    aria-expanded={isOpen}
                    aria-controls={`faq-panel-${idx}`}
                    id={`faq-trigger-${idx}`}
                    onClick={() => toggleItem(idx)}
                  >
                    <span className="faq-trigger-left">
                      <span className="faq-marker" aria-hidden="true">
                        {isOpen ? (
                          <img className="faq-marker-ball" src={capsuleBallImg} alt="" />
                        ) : (
                          <span className="faq-num">{num}</span>
                        )}
                      </span>
                      <span className="faq-question">{item.q}</span>
                    </span>
                    <span className="faq-plus" aria-hidden="true">
                      <span className="faq-plus-line is-h" />
                      <span className="faq-plus-line is-v" />
                    </span>
                  </button>
                  <div
                    id={`faq-panel-${idx}`}
                    role="region"
                    aria-labelledby={`faq-trigger-${idx}`}
                    className="faq-panel"
                  >
                    <div className="faq-panel-inner">
                      <p>{item.a}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default memo(FaqSection);
