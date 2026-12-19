import PageIntro from '../components/PageIntro';

export default function ContactMe({ profile, error }) {
  function composeMessage(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const subject = `Portfolio message from ${data.get('name')}`;
    const body = `Name: ${data.get('name')}\nEmail: ${data.get('email')}\n\n${data.get('message')}`;
    window.location.href = `mailto:${profile.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return <>
    <PageIntro title={<>Let's <em>connect.</em></>} description="I'd love to connect and discuss opportunities, ideas, or software development." />
    {error ? <p role="alert">Unable to load contact information right now.</p> : !profile ? <p>Loading contact information…</p> : (
      <div className="contact-layout">
        <div className="contact-details">
          <h3>{profile.name}{profile.preferredName && ` (${profile.preferredName})`}</h3>
          <p className="contact-title">{profile.title}</p>
          <dl>
            {profile.email && <div><dt>Email</dt><dd><a href={`mailto:${profile.email}`}>{profile.email}</a></dd></div>}
            {profile.phone && <div><dt>Phone</dt><dd><a href={`tel:${profile.phone.replace(/[^+\d]/g, '')}`}>{profile.phone}</a></dd></div>}
            {profile.LinkedIn && <div><dt>LinkedIn</dt><dd><a href={profile.LinkedIn} target="_blank" rel="noreferrer">{profile.LinkedIn}</a></dd></div>}
            {profile.GitHub && <div><dt>GitHub</dt><dd><a href={profile.GitHub} target="_blank" rel="noreferrer">{profile.GitHub}</a></dd></div>}
            {profile.address && <div><dt>Location</dt><dd>{profile.address}</dd></div>}
          </dl>
        </div>
        <section className="message-panel">
          <h3>Send me a message</h3>
          {profile.email ? <form className="contact-form" onSubmit={composeMessage}>
            <label>Your name<input name="name" autoComplete="name" required /></label>
            <label>Your email<input name="email" type="email" autoComplete="email" required /></label>
            <label>Message<textarea name="message" rows="6" required /></label>
            <button type="submit">Open email app ↗</button>
          </form> : <p>Email is currently unavailable.</p>}
        </section>
      </div>
    )}
  </>;
}
