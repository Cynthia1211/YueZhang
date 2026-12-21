import { useLayoutEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import PageIntro from '../components/PageIntro';

function ProjectGallery({ images, title }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const slides = (Array.isArray(images) ? images : [images]).filter(image => typeof image === 'string' && image.trim());
  if (!slides.length) return null;
  if (slides.length === 1) return <img className="detail-image" src={slides[0]} alt={title} />;

  const currentIndex = activeIndex % slides.length;
  const move = direction => setActiveIndex(index => (index + direction + slides.length) % slides.length);
  return <section className="detail-gallery" aria-label={`${title} images`} aria-roledescription="carousel">
    <img className="detail-gallery-image" src={slides[currentIndex]} alt={`${title}, image ${currentIndex + 1} of ${slides.length}`} />
    <button className="gallery-arrow gallery-arrow-previous" type="button" onClick={() => move(-1)} aria-label="Previous image">‹</button>
    <button className="gallery-arrow gallery-arrow-next" type="button" onClick={() => move(1)} aria-label="Next image">›</button>
    <span className="gallery-count" aria-live="polite">{currentIndex + 1} / {slides.length}</span>
  </section>;
}

function CollectionProjects({ projects }) {
  const trackRef = useRef(null);
  const dragRef = useRef(null);
  const suppressClickRef = useRef(false);
  const [dragging, setDragging] = useState(false);

  const startDrag = event => {
    if (event.pointerType === 'mouse' && event.button === 0) {
      suppressClickRef.current = false;
      dragRef.current = null;
    }
    if (event.pointerType !== 'mouse' || event.button !== 0 || event.target.closest('a, button, summary, input, textarea, select')) return;
    dragRef.current = { id: event.pointerId, x: event.clientX, scrollLeft: event.currentTarget.scrollLeft, moved: false };
  };

  const moveDrag = event => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    const distance = event.clientX - drag.x;
    if (!drag.moved && Math.abs(distance) < 5) return;
    if (!drag.moved) {
      drag.moved = true;
      suppressClickRef.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      event.currentTarget.style.scrollSnapType = 'none';
      setDragging(true);
    }
    event.preventDefault();
    event.currentTarget.scrollLeft = drag.scrollLeft - distance;
  };

  const endDrag = event => {
    const drag = dragRef.current;
    if (!drag || drag.id !== event.pointerId) return;
    dragRef.current = null;
    setDragging(false);
    if (!drag.moved) return;
    const track = event.currentTarget;
    track.style.removeProperty('scroll-snap-type');
    const left = track.getBoundingClientRect().left;
    const positions = Array.from(track.querySelectorAll('.collection-card'), card => track.scrollLeft + card.getBoundingClientRect().left - left);
    const nearest = positions.reduce((best, position) => Math.abs(position - track.scrollLeft) < Math.abs(best - track.scrollLeft) ? position : best, positions[0]);
    if (nearest !== undefined) track.scrollTo({ left: nearest, behavior: 'smooth' });
  };

  const handleTrackKeyDown = event => {
    if (event.target !== event.currentTarget || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    const track = trackRef.current;
    const card = track?.querySelector('.collection-card');
    if (!track || !card) return;
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
    track.scrollBy({ left: (event.key === 'ArrowLeft' ? -1 : 1) * (card.getBoundingClientRect().width + gap), behavior: 'smooth' });
  };
  return <section className="collection-projects" aria-label="Projects in this collection">
    <div className="collection-gallery">
    <div ref={trackRef} className={`collection-track${dragging ? ' is-dragging' : ''}`} tabIndex={0} aria-label="Projects; drag, swipe, or use the arrow keys to explore" onPointerDown={startDrag} onPointerMove={moveDrag} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag} onKeyDown={handleTrackKeyDown} onClickCapture={event => { if (suppressClickRef.current) { event.preventDefault(); event.stopPropagation(); suppressClickRef.current = false; } }}>
      {projects.map(project => <article className="collection-card" key={project.id}>
        <h4>{project.title}</h4>
        <p>{project.longDescription || project.description}</p>
        {project.details?.filter(detail => detail.label === 'Responsibility').map(detail => <div className="collection-contribution" key={detail.label}><strong>My contribution</strong><p>{detail.content}</p></div>)}
        {project.details?.some(detail => detail.label !== 'Responsibility') && <details className="collection-tech">
          <summary>Technology and implementation</summary>
          {project.details.filter(detail => detail.label !== 'Responsibility').map(detail => <p key={detail.label}><strong>{detail.label}:</strong> {detail.content}</p>)}
        </details>}
        {project.projectUrl && <a className="text-link" href={project.projectUrl} target="_blank" rel="noreferrer">Try {project.title} ↗</a>}
      </article>)}
    </div>
    </div>
  </section>;
}

export function ProjectList({ projects, error }) {
  return <>
    <PageIntro title={<>Things I've <em>built.</em></>} description="A collection of projects, experiments, and ideas brought to life." />
    {error ? <p role="alert">Unable to load projects right now. Please try again later.</p> : projects === null ? <p>Loading projects…</p> : projects.length === 0 ? <p>No projects to display yet.</p> : (
      <div className="project-grid">
        {projects.map((project, index) => <article className="project-card" key={project.id}>
          <Link to={`/projects/${encodeURIComponent(project.id)}`} className="card-image">
            {project.img_1 && <img src={project.img_1} alt={project.title} />}
            <span className="card-number">{String(index + 1).padStart(2, '0')}</span>
            {project.type === 'collection' && <span className="card-collection">Collection</span>}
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
  if (!project) {
    const parent = projects.find(item => item.subprojects?.some(child => child.id === id));
    if (parent) return <Navigate to={`/projects/${encodeURIComponent(parent.id)}`} replace />;
    return <p>Project not found. <Link to="/projects">Back to projects</Link></p>;
  }
  return <article className="detail">
    <div className="detail-title">
      <div className="detail-title-top">
        <span className="eyebrow">PROJECT / {String(index + 1).padStart(2, '0')}{project.type === 'collection' && ' (collection)'}</span>
        <div className="detail-nav">
          {index > 0 && <Link to={`/projects/${encodeURIComponent(projects[index - 1].id)}`}>← Previous</Link>}
          {index < projects.length - 1 && <Link to={`/projects/${encodeURIComponent(projects[index + 1].id)}`}>Next →</Link>}
        </div>
      </div>
      <h2 className={project.id === 'Project_10' ? 'detail-title-smaller' : undefined}>{project.title}</h2>
    </div>
    <ProjectGallery key={project.id} images={project.img_2} title={project.title} />
    {project.type === 'collection' ? <>
      <div className="collection-intro"><span className="eyebrow">IN THIS COLLECTION</span></div>
      <CollectionProjects key={project.id} projects={project.subprojects} />
    </> : <div className="detail-content">
      <aside><span className="eyebrow">TECHNICAL STACK</span>{project.details?.map(detail => <p key={detail.label}><strong>{detail.label}:</strong> {detail.content}</p>)}</aside>
      <div><span className="eyebrow">THE PROJECT</span><p>{project.longDescription}</p><div className="detail-links">{project.projectUrl && <a className="text-link" href={project.projectUrl} target="_blank" rel="noreferrer">Visit Project ↗</a>}</div></div>
    </div>}
    <div className="detail-bottom">
      <Link className="text-link" to="/projects">← All Projects</Link>
      <div className="detail-nav">
        {index > 0 && <Link to={`/projects/${encodeURIComponent(projects[index - 1].id)}`}>← Previous</Link>}
        {index < projects.length - 1 && <Link to={`/projects/${encodeURIComponent(projects[index + 1].id)}`}>Next →</Link>}
      </div>
    </div>
  </article>;
}
