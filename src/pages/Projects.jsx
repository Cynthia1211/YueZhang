import { useLayoutEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import PageIntro from '../components/PageIntro';

export function ProjectList({ projects, error }) {
  return <>
    <PageIntro title={<>Things I've <em>built.</em></>} description="A collection of projects, experiments, and ideas brought to life." />
    {error ? <p role="alert">Unable to load projects right now. Please try again later.</p> : projects === null ? <p>Loading projects…</p> : projects.length === 0 ? <p>No projects to display yet.</p> : (
      <div className="project-grid">
        {projects.map((project, index) => <article className="project-card" key={project.id}>
          <Link to={`/projects/${encodeURIComponent(project.id)}`} className="card-image">
            {project.img_1 && <img src={project.img_1} alt={project.title} />}
            <span className="card-number">{String(index + 1).padStart(2, '0')}</span>
          </Link>
          <div className="card-body">
            <div className="card-heading"><h3><Link to={`/projects/${encodeURIComponent(project.id)}`}>{project.title}</Link></h3></div>
            <p>{project.description}</p>
            <Link className="text-link" to={`/projects/${encodeURIComponent(project.id)}`}>Explore project <span>→</span></Link>
          </div>
        </article>)}
      </div>
    )}
  </>;
}

export function ProjectDetail({ projects, error }) {
  const { id } = useParams();
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [id]);
  if (error) return <p role="alert">Unable to load this project right now.</p>;
  if (projects === null) return <p>Loading project details…</p>;
  const index = projects.findIndex(project => project.id === id);
  const project = projects[index];
  if (!project) return <p>Project not found. <Link to="/projects">Back to projects</Link></p>;
  return <article className="detail">
    <div className="detail-title">
      <div><span className="eyebrow">PROJECT / {String(index + 1).padStart(2, '0')}</span><h2>{project.title}</h2></div>
      <div className="detail-nav">
        {index > 0 && <Link to={`/projects/${encodeURIComponent(projects[index - 1].id)}`}>← Previous</Link>}
        {index < projects.length - 1 && <Link to={`/projects/${encodeURIComponent(projects[index + 1].id)}`}>Next →</Link>}
      </div>
    </div>
    {project.img_2 && <img className="detail-image" src={project.img_2} alt={project.title} />}
    <div className="detail-content">
      <aside><span className="eyebrow">TECHNICAL STACK</span>{project.details?.map(detail => <p key={detail.label}><strong>{detail.label}:</strong> {detail.content}</p>)}</aside>
      <div><span className="eyebrow">THE PROJECT</span><p>{project.longDescription}</p><div className="detail-links">{project.projectUrl && <a className="text-link" href={project.projectUrl} target="_blank" rel="noreferrer">Visit Project ↗</a>}</div></div>
    </div>
    <div className="detail-bottom">
      <Link className="text-link" to="/projects">← All Projects</Link>
      <div className="detail-nav">
        {index > 0 && <Link to={`/projects/${encodeURIComponent(projects[index - 1].id)}`}>← Previous</Link>}
        {index < projects.length - 1 && <Link to={`/projects/${encodeURIComponent(projects[index + 1].id)}`}>Next →</Link>}
      </div>
    </div>
  </article>;
}
