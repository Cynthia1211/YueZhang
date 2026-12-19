import PageIntro from '../components/PageIntro';

export default function Perspective({ sections, error }) {
  return <>
    <PageIntro title={<>Building in the <em>age of AI.</em></>} description="My thoughts on software development and the developer’s role in the age of AI." />
    <div className="prose">
      {error ? <p role="alert">Unable to load perspective right now.</p> : !sections ? <p>Loading perspective…</p> : (
        <section className="perspective">
          {[...sections].sort((a, b) => a.id - b.id).map(section => <div className="section-block" key={section.id}>
            <h3>{section.subtitle}</h3>
            {section.content.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          </div>)}
        </section>
      )}
    </div>
  </>;
}
