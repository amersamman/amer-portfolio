import { RewardsSimulator } from "@/components/onetap/RewardsSimulator";
import { PlantExplorer } from "@/components/smart-plant/PlantExplorer";
import { DronePipeline, GanDiagram, OneTapFlow } from "./Diagrams";
import { DroneTracker } from "./DroneTracker";
import { InflationChart } from "./InflationChart";

/** Visuals referenced by `visual` keys in content/projects.ts. */
const registry: Record<string, () => React.ReactNode> = {
  "drone-pipeline": () => <DronePipeline />,
  "drone-tracker": () => (
    <>
      <DroneTracker />
      <p className="mt-3 text-xs text-fg-muted">Toy simulation of the follow idea, running in your browser. Not the project&apos;s code or footage.</p>
    </>
  ),
  "gan-diagram": () => <GanDiagram />,
  "inflation-chart": () => <InflationChart />,
  "plant-explorer": () => <PlantExplorer />,
  "onetap-flow": () => <OneTapFlow />,
  "onetap-simulator": () => <RewardsSimulator />,
};

export function ProjectVisual({ name }: { name: string }) {
  const render = registry[name];
  return render ? <>{render()}</> : null;
}

export const visualNames = Object.keys(registry);
