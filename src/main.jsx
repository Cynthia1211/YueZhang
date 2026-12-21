import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Link, Route, Routes } from 'react-router-dom';
import Header from './components/Header';
import ChatWidget from './components/ChatWidget';
import { ProjectList, ProjectDetail } from './pages/Projects';
import Perspective from './pages/Perspective';
import AboutMe from './pages/AboutMe';
import ContactMe from './pages/ContactMe';
import './theme.css';
import './styles.css';

const themes = { winter: 'Cool', jade: 'Warm', spring: 'Dark' };

function App() {
  const [theme, setTheme] = useState(() => { try { return themes[localStorage.getItem('portfolio-theme')] ? localStorage.getItem('portfolio-theme') : 'winter'; } catch { return 'winter'; } });
  const [projectData, setProjectData] = useState(null);
  const [about, setAbout] = useState(null);
  const [aboutError, setAboutError] = useState(false);
  const [perspective, setPerspective] = useState(null);
  const [perspectiveError, setPerspectiveError] = useState(false);
  const [projectError, setProjectError] = useState(false);
  const [profile, setProfile] = useState(null);
  const [profileError, setProfileError] = useState(false);
  const [showBackToTop, setShowBackToTop] = useState(false);
  const displayName = profile?.name ? `${profile.name}${profile.preferredName ? `(${profile.preferredName})` : ''}` : 'Yue Zhang(Cynthia)';
  useEffect(() => { document.documentElement.dataset.theme = theme; try { localStorage.setItem('portfolio-theme', theme); } catch {} }, [theme]);
  useEffect(() => {
    const controller = new AbortController();
    const sources = [
      ['projects', setProjectData, setProjectError],
      ['profile', setProfile, setProfileError],
      ['about', setAbout, setAboutError],
      ['perspective', setPerspective, setPerspectiveError],
    ];
    sources.forEach(([name, setData, setError]) => {
      fetch(`${import.meta.env.BASE_URL}data/${name}.json`, { signal: controller.signal })
        .then(response => { if (!response.ok) throw new Error(`Unable to load ${name}`); return response.json(); })
        .then(setData)
        .catch(err => { if (err.name !== 'AbortError') setError(true); });
    });
    return () => controller.abort();
  }, []);
  useEffect(() => {
    const update = () => setShowBackToTop(window.scrollY > 300);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);
  return (
    <div className="site-shell">
      <Header profile={profile} displayName={displayName} theme={theme} themes={themes} onThemeChange={setTheme} />
      <main><div className="main-inner">
        <Routes>
          <Route path="/" element={<ProjectList projects={projectData} error={projectError} />} />
          <Route path="/home" element={<ProjectList projects={projectData} error={projectError} />} />
          <Route path="/projects" element={<ProjectList projects={projectData} error={projectError} />} />
          <Route path="/projects/:id" element={<ProjectDetail projects={projectData} error={projectError} />} />
          <Route path="/about" element={<AboutMe sections={about} error={aboutError} />} />
          <Route path="/perspective" element={<Perspective sections={perspective} error={perspectiveError} />} />
          <Route path="/contact" element={<ContactMe profile={profile} displayName={displayName} error={profileError} />} />
          <Route path="*" element={<p>Page not found. <Link to="/home">Go home</Link></p>} />
        </Routes>
      </div></main>
      <footer><span>© {new Date().getFullYear()} {displayName}</span></footer>
      {showBackToTop && <button className="back-to-top" type="button" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="Back to top">↑</button>}
      <ChatWidget displayName={displayName} />
    </div>
  );
}

createRoot(document.getElementById('root')).render(<HashRouter><App /></HashRouter>);
