import React, { useEffect, useRef, useState } from 'react';
import { DEFAULT_GIFT } from '../utils/gift.js';

export default function PersonalizeModal({ isOpen, giftData, onClose, onSave, onReset }) {
  const [to, setTo] = useState('');
  const [from, setFrom] = useState('');
  const [msg, setMsg] = useState('');
  const toInputRef = useRef(null);

  useEffect(() => {
    if (isOpen) {
      setTo(giftData.to);
      setFrom(giftData.from === DEFAULT_GIFT.from ? '' : giftData.from);
      setMsg(giftData.msg);
      const timer = window.setTimeout(() => toInputRef.current?.focus(), 60);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [isOpen, giftData]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      to: to.trim().slice(0, 32) || DEFAULT_GIFT.to,
      from: from.trim().slice(0, 32) || DEFAULT_GIFT.from,
      msg: msg.trim().slice(0, 1200) || DEFAULT_GIFT.msg,
    });
  };

  return (
    <div
      className={`modal-backdrop ${isOpen ? 'open' : ''}`}
      aria-hidden={!isOpen}
      role="dialog"
      aria-modal="true"
      aria-labelledby="modalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-card">
        <div className="modal-header">
          <h2 id="modalTitle">Personalize This Gift</h2>
          <button type="button" className="modal-close" onClick={onClose} aria-label="Close">
            ×
          </button>
        </div>
        <p className="modal-desc">
          Add your friend&apos;s name and a sweet note. Your link updates automatically so you can send it directly!
        </p>
        <form className="modal-form" onSubmit={handleSubmit}>
          <label>
            <span>Friend&apos;s name</span>
            <input
              ref={toInputRef}
              type="text"
              maxLength={32}
              value={to}
              onChange={(e) => setTo(e.target.value)}
              placeholder="e.g., Maya"
              autoComplete="off"
            />
          </label>
          <label>
            <span>Your name</span>
            <input
              type="text"
              maxLength={32}
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              placeholder="e.g., Chaitu"
              autoComplete="off"
            />
          </label>
          <label>
            <span>Message inside the gift</span>
            <textarea
              rows={6}
              maxLength={1200}
              value={msg}
              onChange={(e) => setMsg(e.target.value)}
              placeholder="Write your heartfelt note here... Leave a blank line between paragraphs."
            />
          </label>
          <div className="modal-actions">
            <button type="button" className="pill-btn pill-ghost" onClick={onReset}>
              Reset
            </button>
            <button type="submit" className="pill-btn pill-primary">
              Save Gift
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
