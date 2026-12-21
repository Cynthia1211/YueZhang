import PageIntro from '../components/PageIntro';
import MessageForm, { useMessageForm } from '../components/MessageForm';

export default function ContactMe({ profile, displayName, error }) {
  const messageForm = useMessageForm();
  return <>
    <PageIntro title={<>Let's <em>connect.</em></>} description="I'd love to connect and discuss opportunities, ideas, or software development." />
    <div className="contact-layout">
      {error ? <p role="alert">Unable to load contact information right now.</p> : !profile ? <p>Loading contact information…</p> : (
        <div className="contact-details">
          <h3>{displayName}</h3>
          <p className="contact-title">{Array.isArray(profile.title) ? profile.title.join('\n') : profile.title}</p>
          <dl>
            {profile.email && <div><dt>Email</dt><dd><a href={`mailto:${profile.email}`}>{profile.email}</a></dd></div>}
            {profile.phone && <div><dt>Phone</dt><dd><a href={`tel:${profile.phone.replace(/[^+\d]/g, '')}`}>{profile.phone}</a></dd></div>}
            {profile.LinkedIn && <div><dt>LinkedIn</dt><dd><a href={profile.LinkedIn} target="_blank" rel="noreferrer">{profile.LinkedIn}</a></dd></div>}
            {profile.GitHub && <div><dt>GitHub</dt><dd><a href={profile.GitHub} target="_blank" rel="noreferrer">{profile.GitHub}</a></dd></div>}
            {profile.address && <div><dt>Location</dt><dd>{profile.address}</dd></div>}
          </dl>
        </div>
      )}
      <section className="contact-message-panel" aria-labelledby="contact-message-heading">
        <h3 id="contact-message-heading">Send me a message</h3>
        <MessageForm form={messageForm} successPopup />
      </section>
    </div>
  </>;
}
