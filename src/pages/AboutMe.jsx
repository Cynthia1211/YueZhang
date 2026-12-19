import PageIntro from '../components/PageIntro';

export default function AboutMe({ sections, error }) {
  return <>
    <PageIntro title={<>A little more about <em>me.</em></>} description="My journey in the IT industry, from software quality assurance to development." />
    <div className="prose">
      {error ? <p role="alert">Unable to load information about me right now.</p> : !sections ? <p>Loading about me…</p> : (
        <section className="about-me">
          {[...sections].sort((a, b) => a.id - b.id).map(section => <div className="section-block" key={section.id}>
            <h3>{section.subtitle}</h3>
            {section.content.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          </div>)}
        </section>
      )}
    </div>
  </>;
}
