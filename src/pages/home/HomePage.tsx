import {
  ChallengesSection,
  CtaSection,
  HeroSection,
  LandingNavbar,
  SkillsSection,
  TrackingSection,
} from "./components";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <LandingNavbar />
      <main className="flex-1">
        <HeroSection />
        <ChallengesSection />
        <SkillsSection />
        <TrackingSection />
        <CtaSection />
      </main>
    </div>
  );
}
