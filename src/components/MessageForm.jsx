import { useId, useRef, useState } from 'react';
import { contactEndpoint } from '../lib/apiEndpoints';
import { submitContact, validateContact } from '../lib/contact';

export function useMessageForm() {
  const [name, setName] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [success, setSuccess] = useState(false);
  const requestRef = useRef(false);

  const submit = async event => {
    event.preventDefault();
    if (requestRef.current) return;
    const errors = validateContact({ name, contactInfo, message });
    setFieldErrors(errors);
    setError('');
    setSuccess(false);
    if (Object.keys(errors).length) return;
    requestRef.current = true;
    setBusy(true);
    try {
      await submitContact(contactEndpoint, { name, contactInfo, message });
      setName('');
      setContactInfo('');
      setMessage('');
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Your message could not be submitted. Please try again later.');
    } finally {
      requestRef.current = false;
      setBusy(false);
    }
  };

  const updateField = (field, setter) => value => {
    setter(value);
    setFieldErrors(previous => ({ ...previous, [field]: undefined }));
  };
  return { name, setName: updateField('name', setName), contactInfo, setContactInfo: updateField('contactInfo', setContactInfo), message, setMessage: updateField('message', setMessage), busy, error, fieldErrors, success, submit,
    isSubmitting: () => requestRef.current,
    clearFeedback: () => { setError(''); setFieldErrors({}); setSuccess(false); } };
}

export default function MessageForm({ form, successPopup = false }) {
  const id = useId();
  const { name, setName, contactInfo, setContactInfo, message, setMessage, busy, error, fieldErrors, success, submit } = form;
  if (success && !successPopup) return <p className="chat-contact-success" role="status">Your message has been received. Thank you!</p>;

  return <form className="chat-contact-form" onSubmit={submit} noValidate>
    <label htmlFor={`${id}-name`}>Name (required)</label>
    <div className="contact-field"><input id={`${id}-name`} type="text" value={name} onChange={event => setName(event.target.value)} maxLength={100} disabled={busy} autoComplete="name" aria-invalid={!!fieldErrors.name} aria-describedby={fieldErrors.name ? `${id}-name-error` : undefined} required />
      {fieldErrors.name && <span id={`${id}-name-error`} className="contact-field-error" role="alert">{fieldErrors.name}</span>}</div>
    <label htmlFor={`${id}-info`}>Contact information (optional)</label>
    <div className="contact-field"><input id={`${id}-info`} type="text" value={contactInfo} onChange={event => setContactInfo(event.target.value)} maxLength={200} disabled={busy} placeholder="Email or another way to reach you" aria-invalid={!!fieldErrors.contactInfo} aria-describedby={fieldErrors.contactInfo ? `${id}-info-error` : undefined} />
      {fieldErrors.contactInfo && <span id={`${id}-info-error`} className="contact-field-error" role="alert">{fieldErrors.contactInfo}</span>}</div>
    <label htmlFor={`${id}-message`}>Your message (required)</label>
    <div className="contact-field"><textarea id={`${id}-message`} value={message} onChange={event => setMessage(event.target.value)} maxLength={2000} disabled={busy} rows={5} placeholder="Write your message here..." aria-invalid={!!fieldErrors.message} aria-describedby={`${id}-count${fieldErrors.message ? ` ${id}-message-error` : ''}`} required />
      {fieldErrors.message && <span id={`${id}-message-error`} className="contact-field-error" role="alert">{fieldErrors.message}</span>}</div>
    <span id={`${id}-count`} className="chat-contact-count">{message.length} / 2,000</span>
    <div className="contact-submit-wrap">
      {error && <div className="contact-submit-error" role="alert">{error}</div>}
      {success && successPopup && <div className="contact-success-popup" role="status">
        <span>Your message has been received. Thank you!</span>
        <button type="button" onClick={form.clearFeedback} aria-label="Dismiss message">×</button>
      </div>}
      <button type="submit" disabled={busy}>{busy ? 'Sending...' : 'Send message'}</button>
    </div>
  </form>;
}
