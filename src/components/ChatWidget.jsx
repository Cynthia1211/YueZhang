import React, { useEffect, useRef, useState } from 'react';
import { readChatStream } from '../lib/chatStream';
import { submitContact } from '../lib/contact';
import { chatHttpError } from '../lib/apiErrors';

const endpoint = import.meta.env.VITE_CHAT_API_URL || 'http://127.0.0.1:8000/api/chat/stream';
const contactEndpoint = import.meta.env.VITE_CONTACT_API_URL || (/\/chat\/stream\/?$/.test(endpoint)
  ? endpoint.replace(/\/chat\/stream\/?$/, '/contact')
  : new URL('/api/contact', new URL(endpoint, window.location.href)).href);
const clamp = (value, min, max) => Math.min(Math.max(value, min), Math.max(min, max));
const fitWindow = rect => {
  const width = clamp(rect.width, Math.min(280, window.innerWidth), window.innerWidth);
  const height = clamp(rect.height, Math.min(280, window.innerHeight), window.innerHeight);
  return { width, height, left: clamp(rect.left, 0, window.innerWidth - width), top: clamp(rect.top, 0, window.innerHeight - height) };
};
const adjustWindow = (rect, mode, dx, dy) => {
  const { left, top, width, height } = rect;
  if (mode === 'move') return fitWindow({ left: left + dx, top: top + dy, width, height });
  return { left, top, width: clamp(width + dx, Math.min(280, window.innerWidth - left), window.innerWidth - left), height: clamp(height + dy, Math.min(280, window.innerHeight - top), window.innerHeight - top) };
};

export default function ChatWidget({ displayName }) {
  const stages = {
    routing: 'Understanding your question...',
    retrieving: `Looking through information about ${displayName}...`,
    answering: 'Preparing a response...',
  };
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [contactOpen, setContactOpen] = useState(false);
  const [contactName, setContactName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [contactBusy, setContactBusy] = useState(false);
  const [contactError, setContactError] = useState('');
  const [contactSuccess, setContactSuccess] = useState(false);
  const [windowRect, setWindowRect] = useState(null);
  const [smallScreen, setSmallScreen] = useState(() => window.matchMedia('(max-width: 650px)').matches);
  const launcherRef = useRef(null);
  const restoreFocusRef = useRef(false);
  const closeRef = useRef(null);
  const bodyRef = useRef(null);
  const sessionRef = useRef(null);
  const requestRef = useRef(null);
  const windowRef = useRef(null);
  const pointerRef = useRef(null);
  const contactRequestRef = useRef(false);

  useEffect(() => {
    if (!open) {
      if (restoreFocusRef.current) {
        launcherRef.current?.focus();
        restoreFocusRef.current = false;
      }
      return undefined;
    }
    closeRef.current?.focus();
    const handleKeyDown = event => {
      if (event.key === 'Escape') {
        restoreFocusRef.current = true;
        setOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open]);

  useEffect(() => {
    if (open && bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
  }, [messages, status, error, open]);
  useEffect(() => () => requestRef.current?.abort(), []);
  useEffect(() => {
    const fit = () => setWindowRect(rect => rect ? fitWindow(rect) : rect);
    window.addEventListener('resize', fit);
    return () => window.removeEventListener('resize', fit);
  }, []);
  useEffect(() => {
    const query = window.matchMedia('(max-width: 650px)');
    const update = event => {
      setSmallScreen(event.matches);
      if (event.matches) {
        pointerRef.current = null;
        setWindowRect(null);
      }
    };
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  const startPointer = (event, mode) => {
    if (smallScreen || event.button !== 0 || (mode === 'move' && event.target.closest('button'))) return;
    event.preventDefault();
    const { left, top, width, height } = windowRef.current.getBoundingClientRect();
    const rect = fitWindow({ left, top, width, height });
    pointerRef.current = { mode, rect, x: event.clientX, y: event.clientY, id: event.pointerId };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const movePointer = event => {
    const start = pointerRef.current;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!dx && !dy) return;
    setWindowRect(adjustWindow(start.rect, start.mode, dx, dy));
  };

  const endPointer = event => {
    if (pointerRef.current?.id === event.pointerId) pointerRef.current = null;
  };

  const handleWindowKey = (event, mode) => {
    if (smallScreen) return;
    if (mode === 'move' && event.target !== event.currentTarget) return;
    const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    if (!directions[event.key]) return;
    event.preventDefault();
    const { left, top, width, height } = windowRef.current.getBoundingClientRect();
    const [dx, dy] = directions[event.key].map(value => value * (event.shiftKey ? 40 : 10));
    setWindowRect(adjustWindow({ left, top, width, height }, mode, dx, dy));
  };

  const close = () => {
    restoreFocusRef.current = true;
    setOpen(false);
  };

  const reset = () => {
    requestRef.current?.abort();
    requestRef.current = null;
    sessionRef.current = null;
    setMessages([]);
    setDraft('');
    setStatus('');
    setError('');
    setBusy(false);
  };

  const openContact = () => {
    if (contactOpen) return;
    setContactError('');
    setContactSuccess(false);
    setContactOpen(true);
  };

  const returnToChat = () => {
    if (contactRequestRef.current) return;
    const text = contactSuccess
      ? `Thank you for your message! It has been received. If you provided contact information, ${displayName} will respond within 48 hours.`
      : 'What else can I help you with?';
    setMessages(previous => [...previous, { role: 'assistant', text }]);
    setContactOpen(false);
  };

  const sendContact = async event => {
    event.preventDefault();
    if (contactRequestRef.current) return;
    contactRequestRef.current = true;
    setContactBusy(true);
    setContactError('');
    try {
      await submitContact(contactEndpoint, { name: contactName, contactInfo, message: contactMessage });
      setContactName('');
      setContactInfo('');
      setContactMessage('');
      setContactSuccess(true);
    } catch (err) {
      setContactError(err.message || 'Your message could not be submitted. Please try again later.');
    } finally {
      contactRequestRef.current = false;
      setContactBusy(false);
    }
  };

  const send = async event => {
    event.preventDefault();
    const message = draft.trim();
    if (!message || message.length > 2000 || requestRef.current) return;
    const controller = new AbortController();
    requestRef.current = controller;
    setBusy(true);
    setError('');
    setStatus('Preparing a response...');
    setDraft('');
    const answerId = Symbol('answer');
    setMessages(previous => [...previous, { role: 'user', text: message }, { id: answerId, role: 'assistant', text: '', incomplete: false }]);
    let completed = false;
    let streamStarted = false;
    const updateAnswer = update => setMessages(previous => {
      const next = [...previous];
      const index = next.findIndex(item => item.id === answerId);
      if (index !== -1) next[index] = { ...next[index], ...update(next[index]) };
      return next;
    });

    try {
      const payload = { message };
      if (sessionRef.current) payload.session_id = sessionRef.current;
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream' },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
      if (!response.ok) {
        if (response.status === 404) sessionRef.current = null;
        throw new Error(await chatHttpError(response));
      }
      if (!response.body) throw new Error('The chat service returned an empty response. Please try again.');
      streamStarted = true;
      await readChatStream(response.body, (type, data) => {
        if (type === 'session' && data.session_id) sessionRef.current = data.session_id;
        if (type === 'action' && data.type === 'open_contact_form') updateAnswer(() => ({ offerContact: true }));
        if (type === 'action' && data.type === 'download_resume') updateAnswer(() => ({ offerResume: true }));
        if (type === 'status') setStatus(stages[data.stage] || 'Preparing a response...');
        if (type === 'answer' && typeof data.text === 'string') {
          setStatus('');
          updateAnswer(last => ({ text: last.text + data.text }));
        }
        if (type === 'done') {
          if (data.session_id) sessionRef.current = data.session_id;
          completed = true;
          setStatus('');
          return false;
        }
        if (type === 'error') throw new Error(typeof data.message === 'string' ? data.message : 'Something went wrong. Please try again.');
      });
      if (!completed) throw new Error('The response was interrupted. Please try again.');
    } catch (err) {
      if (controller.signal.aborted) return;
      setError(err instanceof TypeError ? (streamStarted ? 'The response was interrupted. Please try again.' : 'Unable to reach the chat service. Please check your connection and try again.') : err.message || 'Unable to reach the chat service. Please try again later.');
      updateAnswer(() => ({ incomplete: true }));
    } finally {
      if (requestRef.current === controller) {
        requestRef.current = null;
        setBusy(false);
        setStatus('');
      }
    }
  };

  return (
    <div className={`chat-widget${open ? ' chat-widget-open' : ''}`}>
      {open && (
        <section ref={windowRef} className={`chat-window${windowRect ? ' chat-window-positioned' : ''}`} style={windowRect || undefined} id="chat-window" aria-labelledby="chat-title">
          <div className="chat-header" tabIndex={smallScreen ? undefined : 0} aria-label={smallScreen ? undefined : 'Move chat window with arrow keys'} onKeyDown={event => handleWindowKey(event, 'move')} onPointerDown={event => startPointer(event, 'move')} onPointerMove={movePointer} onPointerUp={endPointer} onPointerCancel={endPointer} onLostPointerCapture={endPointer}>
            <div>
              <span className="chat-kicker">LET'S CHAT</span>
              <h2 id="chat-title">Get to know <em>me.</em></h2>
              <p>Ask her assistant about her work and experience.</p>
            </div>
            <button ref={closeRef} className="chat-close" type="button" onClick={close} aria-label="Close chat">×</button>
          </div>
          <div className="chat-toolbar"><button type="button" onClick={openContact}>Leave a message</button><button type="button" disabled={contactOpen && contactBusy} onClick={() => { reset(); setContactOpen(false); }}>New conversation</button></div>
          {contactOpen ? (
            <div className="chat-contact-panel">
              <button className="chat-contact-back" type="button" disabled={contactBusy} onClick={returnToChat}>← Back to chat</button>
              <h3>Leave a message</h3>
              <p>Your name, optional contact information, and message will be sent to {displayName}. Your chat history is not included.</p>
              {contactSuccess ? <p className="chat-contact-success" role="status">Your message has been received. Thank you!</p> : (
                <form className="chat-contact-form" onSubmit={sendContact} noValidate>
                  <label htmlFor="chat-contact-name">Name (required)</label>
                  <input id="chat-contact-name" type="text" value={contactName} onChange={event => setContactName(event.target.value)} maxLength={100} disabled={contactBusy} autoComplete="name" required />
                  <label htmlFor="chat-contact-info">Contact information (optional)</label>
                  <input id="chat-contact-info" type="text" value={contactInfo} onChange={event => setContactInfo(event.target.value)} maxLength={200} disabled={contactBusy} placeholder="Email or another way to reach you" />
                  <label htmlFor="chat-contact-message">Your message (required)</label>
                  <textarea id="chat-contact-message" value={contactMessage} onChange={event => setContactMessage(event.target.value)} maxLength={2000} disabled={contactBusy} rows={5} placeholder="Write your message here..." aria-describedby="chat-contact-count" required />
                  <span id="chat-contact-count" className="chat-contact-count">{contactMessage.length} / 2,000</span>
                  {contactError && <p className="chat-contact-error" role="alert">{contactError}</p>}
                  <button type="submit" disabled={contactBusy}>{contactBusy ? 'Sending...' : 'Send message'}</button>
                </form>
              )}
            </div>
          ) : <>
          <div className="chat-body" ref={bodyRef}>
            <div className="chat-row"><span className="chat-avatar" aria-hidden="true">Y</span><div className="chat-message"><strong>Hi there! 👋</strong><p>I'm the personal assistant for {displayName}. Feel free to ask me about her experience, projects, or skills. You can also <a href="#leave-a-message" onClick={event => { event.preventDefault(); openContact(); }}>leave her a message</a>.</p></div></div>
            {messages.map((item, index) => (
              <React.Fragment key={index}><div className={`chat-row chat-row-${item.role}`}>
                {item.role === 'assistant' && <span className="chat-avatar" aria-hidden="true">Y</span>}
                <div className={item.role === 'assistant' && !item.text && !item.incomplete ? 'chat-status' : 'chat-message'} aria-live={item.role === 'assistant' && !item.text && !item.incomplete ? 'polite' : undefined}>{item.text || (item.incomplete ? 'No response received.' : status || 'Thinking...')}{item.incomplete && <span className="chat-incomplete">Response incomplete</span>}</div>
              </div>
              {item.offerContact && <div className="chat-contact-offer"><button type="button" onClick={openContact}>Leave a message for {displayName} →</button></div>}
              {item.offerResume && <div className="chat-contact-offer"><a href={`${import.meta.env.BASE_URL}resume.pdf`} download="Yue-Zhang-Resume.pdf">Download Resume ↓</a></div>}
              </React.Fragment>
            ))}
            {error && <p className="chat-error" role="alert">{error}</p>}
          </div>
          <form className="chat-compose" onSubmit={send}>
            <div className="chat-input-row">
              <input aria-label="Message" placeholder="Type your question..." value={draft} onChange={event => setDraft(event.target.value)} maxLength={2000} disabled={busy} />
              <button type="submit" aria-label="Send message" disabled={busy || !draft.trim()}>↑</button>
            </div>
            <p>Ask about the projects and experience of {displayName}.</p>
          </form>
          </>}
          {!smallScreen && <button className="chat-resize" type="button" aria-label="Resize chat window; use arrow keys" onKeyDown={event => handleWindowKey(event, 'resize')} onPointerDown={event => startPointer(event, 'resize')} onPointerMove={movePointer} onPointerUp={endPointer} onPointerCancel={endPointer} onLostPointerCapture={endPointer} />}
        </section>
      )}
      <button ref={launcherRef} className="chat-launcher" type="button" hidden={open} onClick={() => setOpen(true)} aria-expanded={open} aria-controls="chat-window">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="M20 11.5a7.5 7.5 0 0 1-7.5 7.5H8l-4 2v-4.6a7.5 7.5 0 1 1 16-4.9Z" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round"/><path d="M8.5 11.5h.01m4 0h.01m4 0h.01" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/></svg>
        <span>Ask me</span>
      </button>
    </div>
  );
}
