export default function SectionContent({ sections, error, errorMessage, loadingMessage, className }) {
  return <div className="prose">
    {error ? <p role="alert">{errorMessage}</p> : !sections ? <p>{loadingMessage}</p> : (
      <section className={className}>
        {[...sections].sort((a, b) => a.id - b.id).map(section => <div className="section-block" key={section.id}>
          <h3>{section.subtitle}</h3>
          {section.content.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
        </div>)}
      </section>
    )}
  </div>;
}
