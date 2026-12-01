import { useEffect, useState } from "react";
import { Reveal, Note, SectionTag } from "@/components/ui";
import KMeansLab from "./KMeans";
import Notebook from "./Notebook";
import Diagnostics from "./Diagnostics";
import Explain from "./Explain";
import Viz from "./Viz";
import { LabSkeleton } from "./Skeleton";

/** Brief boot sequence so heavier modules mount behind a proper loading state */
function useBoot() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => setReady(true), 350);
    return () => window.clearTimeout(t);
  }, []);
  return ready;
}

export default function DataLab() {
  const ready = useBoot();
  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-14 grid items-end gap-8 lg:grid-cols-12">
        <div className="lg:col-span-8">
          <SectionTag n="03" label="Data Lab" />
          <Reveal>
            <h2 id="lab-title" className="mt-5 font-display text-[clamp(2.6rem,6.6vw,6rem)] leading-[0.95]">
              A workspace for{" "}
              <span className="italic text-accent">curious</span> numbers.
            </h2>
          </Reveal>
        </div>
        <div className="lg:col-span-4">
          <p className="text-muted">
            Five small experiments. Everything computes live in your browser — real k-means, real polynomial fits, real SHAP values — on seeded, synthetic
            data. Poke at it.
          </p>
          <Note className="mt-3" rotate={-2}>
            drag, slide, break things ↓
          </Note>
        </div>
      </div>

      {ready ? (
        <div className="grid gap-5 lg:grid-cols-12">
          <KMeansLab />
          <Notebook />
          <Explain />
          <Diagnostics />
          <Viz />
        </div>
      ) : (
        <LabSkeleton />
      )}
    </div>
  );
}
