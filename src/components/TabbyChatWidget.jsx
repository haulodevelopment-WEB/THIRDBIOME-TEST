import { memo, useState, useRef, useEffect, useCallback } from 'react';
import mascotFaceImg from '../assets/images/tabby-face.webp';
import './tabby-chat-widget.css';
import TabbyLauncher3D from './TabbyLauncher3D.jsx';

import { PRESET_QA, WELCOME_MESSAGE, getSmartReply } from '../data/tabbyAnswers.js';

const INITIAL_VISIBLE_COUNT = 7;
const INITIAL_MESSAGES = [{ id: 'm1', sender: 'tabby', text: WELCOME_MESSAGE }];

// Render only trusted Third Biome links; user messages remain plain text.
function AnswerText({ text }) {
  return text.split(/(\[[^\]]+\]\(https:\/\/thirdbiome\.com\/[^)\s]*\))/g).map((part, index) => {
    const match = part.match(/^\[([^\]]+)\]\((https:\/\/thirdbiome\.com\/[^)\s]*)\)$/);
    return match ? <a key={index} href={match[2]} target="_blank" rel="noopener noreferrer" style={{ textDecoration: 'underline' }} aria-label={`${match[1]} (opens in a new tab)`}>{match[1]}</a> : part;
  });
}

function TabbyChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [showAllChips, setShowAllChips] = useState(false);
  const [messages, setMessages] = useState(INITIAL_MESSAGES);
  const [inputValue, setInputValue] = useState('');
  const [headerReplayCount, setHeaderReplayCount] = useState(0);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    const handleOpen = () => setIsOpen(true);
    window.addEventListener('open-tabby-chat', handleOpen);
    return () => window.removeEventListener('open-tabby-chat', handleOpen);
  }, []);

  useEffect(() => {
    if (isOpen && messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const sendQuestion = useCallback((questionText, presetAnswer) => {
    const trimmed = questionText.trim();
    if (!trimmed) return;

    const answerText = presetAnswer || getSmartReply(trimmed);
    const ts = Date.now();
    setMessages((prev) => [
      ...prev,
      { id: `u-${ts}`, sender: 'user', text: trimmed },
      { id: `t-${ts + 1}`, sender: 'tabby', text: answerText },
    ]);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    sendQuestion(inputValue);
    setInputValue('');
  };

  const visibleChips = showAllChips ? PRESET_QA : PRESET_QA.slice(0, INITIAL_VISIBLE_COUNT);

  return (
    <div
      className="tabby-widget-root"
      onWheel={(e) => e.stopPropagation()}
      onTouchMove={(e) => e.stopPropagation()}
    >
      {isOpen && (
        <section className="tabby-chat-panel" role="dialog" aria-label="Ask Tabby AI assistant">
          <header className="tabby-chat-header">
            <div className="tabby-chat-header-left">
              <button
                type="button"
                className="tabby-chat-avatar-wrap"
                onClick={() => setHeaderReplayCount((c) => c + 1)}
                aria-label="Replay Tabby animation"
                title="Replay Tabby animation"
              >
                <span className="tabby-chat-avatar-peek">
                  <TabbyLauncher3D replayTrigger={headerReplayCount} />
                </span>
              </button>
              <div>
                <span className="tabby-chat-eyebrow">
                  <span className="tabby-live-dot" aria-hidden="true" />
                  MEET TABBY · YOUR GUT BOT
                </span>
                <h3>Why postbiotics skip the guesswork</h3>
              </div>
            </div>
            <button
              type="button"
              className="tabby-chat-close"
              onClick={() => setIsOpen(false)}
              aria-label="Close Tabby chat"
            >
              ✕
            </button>
          </header>

          <div className="tabby-chat-messages">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`tabby-msg-row ${msg.sender === 'user' ? 'is-user' : 'is-tabby'}`}
              >
                {msg.sender === 'tabby' && (
                  <img className="tabby-msg-avatar" src={mascotFaceImg} alt="" aria-hidden="true" />
                )}
                <div className="tabby-msg-content">
                  <span className="tabby-msg-name">
                    {msg.sender === 'tabby' ? 'TABBY' : 'YOU'}
                  </span>
                  <div className="tabby-msg-bubble">{msg.sender === 'tabby' ? <AnswerText text={msg.text} /> : msg.text}</div>
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <div className="tabby-chat-topics">
            <span className="tabby-topics-label">ASK TABBY ANYTHING:</span>
            <div className="tabby-topics-grid">
              {visibleChips.map((item) => (
                <button
                  key={item.q}
                  type="button"
                  className="tabby-topic-chip"
                  onClick={() => sendQuestion(item.q, item.a)}
                >
                  {item.q}
                </button>
              ))}
              <button
                type="button"
                className="tabby-topic-chip is-toggle"
                onClick={() => setShowAllChips((prev) => !prev)}
              >
                {showAllChips ? '− Less' : `+ ${PRESET_QA.length - INITIAL_VISIBLE_COUNT} More`}
              </button>
            </div>
          </div>

          <p className="tabby-chat-disclaimer">
            <svg
              className="tabby-disclaimer-icon"
              viewBox="0 0 24 24"
              width="14"
              height="14"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            </svg>
            <span>Tabby is a guide, not a doctor. For health worries, please see one.</span>
          </p>

          <form className="tabby-chat-form" onSubmit={handleSubmit}>
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask about pre, pro, postbiotics..."
              aria-label="Ask Tabby a question"
            />
            <button type="submit" className="tabby-chat-send">
              Send
            </button>
          </form>
        </section>
      )}

      {(
        <button
          type="button"
          className="tabby-launcher-pill"
          style={isOpen ? { display: 'none' } : undefined}
          onClick={() => setIsOpen(true)}
          aria-label="Open Ask Tabby chat"
        >
          <span className="tabby-launcher-avatar">
            <span className="tabby-launcher-peek"><TabbyLauncher3D /></span>
          </span>
          <span className="tabby-launcher-text">Ask Tabby</span>
        </button>
      )}
    </div>
  );
}

export default memo(TabbyChatWidget);
