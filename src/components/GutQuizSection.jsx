import { memo } from 'react';
import { ArrowRightIcon } from './ArrowIcon.jsx';
import './gut-quiz-section.css';

function GutQuizSection() {
  return (
    <section className="gut-quiz-section" id="gut-quiz" aria-labelledby="gut-quiz-title">
      <div className="gut-quiz-inner">
        <div className="gut-quiz-panel">
          <div className="gut-quiz-copy">
            <p className="section-kicker">15 / YOUR STARTING POINT</p>
            <h2 id="gut-quiz-title">
              Start <span>with your gut.</span>
            </h2>
            <p className="section-description">
              Take a moment to reflect on your digestion and everyday habits. Six short questions can help you explore
              your starting point.
            </p>
            <div className="gut-quiz-meta">
              <span className="gut-quiz-pill">6 questions</span>
              <span className="gut-quiz-dot" aria-hidden="true">·</span>
              <span>A simple self-check</span>
            </div>
            <div className="gut-quiz-actions">
              <a
                className="gut-quiz-cta"
                href="https://thirdbiome.com/quiz"
                target="_blank"
                rel="noopener noreferrer"
              >
                Take the gut quiz <span aria-hidden="true"><ArrowRightIcon /></span>
              </a>
              <p className="gut-quiz-note">An educational self-check, not a medical diagnosis.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default memo(GutQuizSection);
