import programs from "../src/data/programs.json";
import candidate from "../src/data/sampleCandidate.json";
import GradPilotHome from "../src/components/GradPilotHome";

export default function Home() {
  return <GradPilotHome programs={programs} defaultCandidate={candidate} />;
}