import { Link, NavLink } from 'react-router-dom';

export default function Header({ profile, theme, themes, onThemeChange }) {
  return (
    <header className="site-header">
      <div className="header-top">
        <div className="header-identity">
          <Link className="brand" to="/home">
            <span className="brand-copy">{profile?.name}<small>{profile?.title}</small></span>
          </Link>
          <div className="header-contact" aria-label="Contact links">
            {profile?.email && <div><span>Email: </span><a href={`mailto:${profile.email}`}>{profile.email}</a></div>}
            {profile?.LinkedIn && <div><span>LinkedIn: </span><a href={profile.LinkedIn} target="_blank" rel="noreferrer">{profile.LinkedIn}</a></div>}
            {profile?.GitHub && <div><span>GitHub: </span><a href={profile.GitHub} target="_blank" rel="noreferrer">{profile.GitHub}</a></div>}
          </div>
        </div>
      </div>
      <div className="header-bottom">
        <nav aria-label="Main navigation">
          <NavLink to="/home">My Projects</NavLink>
          <NavLink to="/perspective">My Perspective</NavLink>
          <NavLink to="/about">About Me</NavLink>
          <NavLink to="/contact">Contact Me</NavLink>
        </nav>
        <div className="theme-toggle" role="group" aria-label="Color theme">
          {Object.entries(themes).map(([value, label]) => (
            <button key={value} type="button" aria-pressed={theme === value} onClick={() => onThemeChange(value)}>{label}</button>
          ))}
        </div>
      </div>
    </header>
  );
}
