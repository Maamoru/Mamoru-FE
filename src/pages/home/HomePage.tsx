import { PublicFooter, PublicNavbar } from "@/components/layout";
import {
  ChallengesSection,
  CtaSection,
  HeroSection,
  SkillsSection,
  TrackingSection,
} from "./components";

export default function HomePage() {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip">
      <PublicNavbar />
      <main className="flex-1">
        <HeroSection />
        <ChallengesSection />
        <SkillsSection />
        <TrackingSection />
        <CtaSection />
      </main>
      <PublicFooter />
    </div>
  );
}
