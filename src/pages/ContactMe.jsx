import PageIntro from '../components/PageIntro';

export default function ContactMe({ profile, displayName, error }) {
  return <>
    <PageIntro title={<>Let's <em>connect.</em></>} description="I'd love to connect and discuss opportunities, ideas, or software development." />
    {error ? <p role="alert">Unable to load contact information right now.</p> : !profile ? <p>Loading contact information…</p> : (
      <div className="contact-layout">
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
      </div>
    )}
  </>;
}
