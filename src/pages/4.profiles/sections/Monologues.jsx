/* Monologues */
import { useMonologues } from "@/store/tanstackStore/queries/site";
import MonologueCard from "./MonologueCard";

/** The talent's showcase clips, newest first. Hidden when there are none. */
export default function Monologues({ talentId }) {
  const { data: clips = [] } = useMonologues(talentId);
  if (!clips.length) return null;
  return (
    <section aria-labelledby="monologues-title" className="shell z-10 mb-24 flex flex-col gap-8">
      <div className="flex flex-col items-center gap-3 text-center">
        <p className="text-xs font-bold uppercase tracking-widest text-brand">Watch them work</p>
        <h3 id="monologues-title" className="text-title text-text-primary">Monologues</h3>
      </div>
      <div className="grid grid-cols-1 gap-8 md:grid-cols-2 xl:grid-cols-3">
        {clips.map((m) => <MonologueCard key={m.id} monologue={m} />)}
      </div>
    </section>
  );
}
