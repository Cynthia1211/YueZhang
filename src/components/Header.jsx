import { Link, NavLink } from 'react-router-dom';

export default function Header({ profile, displayName, theme, themes, onThemeChange }) {
  const themeToggle = (className) => (
    <div className={`theme-toggle ${className}`} role="group" aria-label="Color theme">
      {className === 'theme-toggle-mobile' && <span className="theme-toggle-label" aria-hidden="true">THEME</span>}
      {Object.entries(themes).map(([value, label]) => (
        <button key={value} type="button" data-theme-option={value} aria-label={`${label} theme`} aria-pressed={theme === value} onClick={() => onThemeChange(value)}><span>{label}</span></button>
      ))}
    </div>
  );
  return (
    <header className="site-header">
      <div className="header-top">
        <div className="header-identity">
          <Link className="brand" to="/home">
            <span className="brand-copy">{displayName}<small>{Array.isArray(profile?.title) ? profile.title.join(' | ') : profile?.title}</small></span>
          </Link>
          <div className="header-contact" aria-label="Contact links">
            {profile?.email && <div><span>Email: </span><a href={`mailto:${profile.email}`}>{profile.email}</a></div>}
            {profile?.LinkedIn && <div><span>LinkedIn: </span><a href={profile.LinkedIn} target="_blank" rel="noreferrer">{profile.LinkedIn}</a></div>}
            {profile?.GitHub && <div><span>GitHub: </span><a href={profile.GitHub} target="_blank" rel="noreferrer">{profile.GitHub}</a></div>}
          </div>
        </div>
        {themeToggle('theme-toggle-mobile')}
      </div>
      <div className="header-bottom">
        <nav aria-label="Main navigation">
          <NavLink to="/home">My Projects</NavLink>
          <NavLink to="/perspective">My Perspective</NavLink>
          <NavLink to="/about">About Me</NavLink>
          <NavLink to="/contact">Contact Me</NavLink>
        </nav>
        {themeToggle('theme-toggle-desktop')}
      </div>
    </header>
  );
}
