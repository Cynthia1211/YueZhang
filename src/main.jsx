import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter, Link, NavLink, Route, Routes, useParams } from 'react-router-dom';
import { initializeApp } from 'firebase/app';
import { collection, getFirestore, onSnapshot } from 'firebase/firestore';
import about from './content/about.html?raw';
import perspective from './content/perspective.html?raw';
import './theme.css';
import './styles.css';

const app = initializeApp({ apiKey: 'AIzaSyDBtsjpZ80cmzlXnxq6iwnXgrcEzi0pLC4', authDomain: 'yuezhangprofile-52c27.firebaseapp.com', projectId: 'yuezhangprofile-52c27', storageBucket: 'yuezhangprofile-52c27.firebasestorage.app', messagingSenderId: '933438922380', appId: '1:933438922380:web:59cf9b922fc7fa4e5a65a9' });
const db = getFirestore(app);
const themes = { winter: 'Winter Sunshine', spring: 'Spring Palette · Night', jade: 'Jade & Amber' };

function ProjectList({ projects, error }) {
  return <><div className="page-intro"><span className="eyebrow">SELECTED WORK / 01</span><h2>Things I've <em>built.</em></h2><p>A collection of projects, experiments, and ideas brought to life.</p></div>{error ? <p role="alert">Unable to load projects right now. Please try again later.</p> : projects === null ? <p>Loading projects…</p> : projects.length === 0 ? <p>No projects to display yet.</p> : <div className="project-grid">{projects.map((project, index) => <article className="project-card" key={project.id}><Link to={`/projects/${encodeURIComponent(project.id)}`} className="card-image"><img src={project.img_1} alt={project.title} /><span className="card-number">{String(index + 1).padStart(2, '0')}</span></Link><div className="card-body"><div className="card-heading"><h3><Link to={`/projects/${encodeURIComponent(project.id)}`}>{project.title}</Link></h3><Link className="arrow" to={`/projects/${encodeURIComponent(project.id)}`} aria-label={`View ${project.title}`}>↗</Link></div><p>{project.description}</p><Link className="text-link" to={`/projects/${encodeURIComponent(project.id)}`}>Explore project <span>→</span></Link></div></article>)}</div>}</>;
}
function ProjectDetail({ projects, error }) {
  const { id } = useParams();
  if (error) return <p role="alert">Unable to load this project right now.</p>;
  if (projects === null) return <p>Loading project details…</p>;
  const index = projects.findIndex(project => project.id === id);
  const project = projects[index];
  if (!project) return <p>Project not found. <Link to="/projects">Back to projects</Link></p>;
  return <article className="detail"><Link className="text-link" to="/projects">← All projects</Link><div className="detail-title"><div><span className="eyebrow">PROJECT / {String(index + 1).padStart(2, '0')}</span><h2>{project.title}</h2></div><div className="detail-nav">{index > 0 && <Link to={`/projects/${encodeURIComponent(projects[index - 1].id)}`}>← Previous</Link>}{index < projects.length - 1 && <Link to={`/projects/${encodeURIComponent(projects[index + 1].id)}`}>Next →</Link>}</div></div>{project.img_2 && <img className="detail-image" src={project.img_2} alt={project.title} />}<div className="detail-content"><div><span className="eyebrow">THE PROJECT</span><p>{project.longDescription}</p>{project.projectUrl && <a className="text-link" href={project.projectUrl} target="_blank" rel="noreferrer">Visit project ↗</a>}</div><aside><span className="eyebrow">TECHNICAL STACK</span>{['frontend', 'backend', 'database', 'others', 'usedTech'].map(key => project[key] && <p key={key}><strong>{key === 'usedTech' ? 'Used technologies' : key[0].toUpperCase() + key.slice(1)}:</strong> {project[key]}</p>)}</aside></div></article>;
}
function TextPage({ title, number, html }) { return <><div className="page-intro"><span className="eyebrow">A LITTLE MORE / {number}</span><h2>{title}</h2></div><div className="prose" dangerouslySetInnerHTML={{ __html: html }} /></>; }
function Contact() { return <><div className="page-intro"><span className="eyebrow">SAY HELLO</span><h2>Let's <em>connect.</em></h2><p>I'd love to chat about projects, coursework, or software development.</p></div><form className="contact-form" onSubmit={event => { event.preventDefault(); alert('Thank you for your comment'); event.currentTarget.reset(); }}><label>Your name<input name="name" required /></label><label>Your email<input name="email" type="email" required /></label><label>Your comment<textarea name="comment" required rows="5" /></label><button type="submit">Submit</button></form></>; }
function App() {
  const [theme, setTheme] = useState(() => { try { return themes[localStorage.getItem('portfolio-theme')] ? localStorage.getItem('portfolio-theme') : 'winter'; } catch { return 'winter'; } });
  const [projects, setProjects] = useState(null);
  const [error, setError] = useState(false);
  const [profile, setProfile] = useState(null);
  const [showQr, setShowQr] = useState(false);
  useEffect(() => { document.documentElement.dataset.theme = theme; try { localStorage.setItem('portfolio-theme', theme); } catch {} }, [theme]);
  useEffect(() => onSnapshot(collection(db, 'projectOpenHouse'), snapshot => { setProjects(snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id })).reverse()); setError(false); }, () => setError(true)), []);
  useEffect(() => { const controller = new AbortController(); fetch('http://13.59.131.70:8080/api/profile', { signal: controller.signal }).then(response => { if (!response.ok) throw new Error(); return response.json(); }).then(setProfile).catch(() => {}); return () => controller.abort(); }, []);
  return <div className="site-shell"><header className="site-header"><div className="header-top"><Link className="brand" to="/home"><span className="brand-mark">Y<span>.</span></span><span className="brand-copy">YUE ZHANG<small>SOFTWARE DEVELOPER</small></span></Link><div className="header-actions"><label htmlFor="theme-select">THEME</label><select id="theme-select" value={theme} onChange={event => setTheme(event.target.value)}>{Object.entries(themes).map(([value, label]) => <option value={value} key={value}>{label}</option>)}</select><button className="qr-button" type="button" onClick={() => setShowQr(true)} aria-label="Show QR code">▦</button></div></div><div className="header-bottom"><nav aria-label="Main navigation"><NavLink to="/home">My Projects</NavLink><NavLink to="/perspective">My Perspective</NavLink><NavLink to="/about">About Me</NavLink></nav><span className="header-note">PORTFOLIO / {new Date().getFullYear()}</span></div></header><main><div className="main-inner"><Routes><Route path="/" element={<ProjectList projects={projects} error={error} />} /><Route path="/home" element={<ProjectList projects={projects} error={error} />} /><Route path="/projects" element={<ProjectList projects={projects} error={error} />} /><Route path="/projects/:id" element={<ProjectDetail projects={projects} error={error} />} /><Route path="/about" element={<TextPage title={<>A little about <em>me.</em></>} number="03" html={about} />} /><Route path="/perspective" element={<TextPage title={<>My <em>perspective.</em></>} number="02" html={perspective} />} /><Route path="/contact" element={<Contact />} /><Route path="*" element={<p>Page not found. <Link to="/home">Go home</Link></p>} /></Routes></div></main><footer><div><strong>YUE ZHANG<span>.</span></strong><p>Made with curiosity & care.</p></div><div className="footer-contact">{profile?.email && <a href={`mailto:${profile.email}`}>{profile.email}</a>}{profile?.phone && <span>{profile.phone}</span>}{profile?.address && <span>{profile.address}</span>}<span>© {new Date().getFullYear()} Yue Zhang</span></div></footer>{showQr && <div className="modal-backdrop" onClick={() => setShowQr(false)}><div className="modal" role="dialog" aria-modal="true" aria-label="QR code" onClick={event => event.stopPropagation()}><button type="button" onClick={() => setShowQr(false)} aria-label="Close QR code">×</button><img src={import.meta.env.BASE_URL + 'images/qr.png'} alt="QR code" /></div></div>}</div>;
}

createRoot(document.getElementById('root')).render(<HashRouter><App /></HashRouter>);
