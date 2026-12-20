import PageIntro from '../components/PageIntro';
import SectionContent from '../components/SectionContent';

export default function Perspective({ sections, error }) {
  return <>
    <PageIntro title={<>Building in the <em>age of AI.</em></>} description="My thoughts on software development and the developer’s role in the age of AI." />
    <SectionContent sections={sections} error={error} className="perspective" errorMessage="Unable to load perspective right now." loadingMessage="Loading perspective…" />
  </>;
}
