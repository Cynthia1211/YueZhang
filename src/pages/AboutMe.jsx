import PageIntro from '../components/PageIntro';
import SectionContent from '../components/SectionContent';

export default function AboutMe({ sections, error }) {
  return <>
    <PageIntro title={<>A little more about <em>me.</em></>} description="My journey in the IT industry, from software quality assurance to development." />
    <SectionContent sections={sections} error={error} className="about-me" errorMessage="Unable to load information about me right now." loadingMessage="Loading about me…" />
  </>;
}
