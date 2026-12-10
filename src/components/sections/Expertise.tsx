import SectionHeading from "@/components/ui/SectionHeading";
import ExpertiseExplorer from "./ExpertiseExplorer";

export default function Expertise() {
  return (
    <section aria-labelledby="exp-title" className="border-b border-line bg-obsidian py-24 md:py-36">
      <div className="mx-auto w-full max-w-site px-gutter">
        <SectionHeading index="02" eyebrow="Engineering expertise" title={<span id="exp-title">Eight disciplines. One accountable engineer.</span>}>
          What each capability means for your business, what it involves technically, and how an engagement is scoped.
        </SectionHeading>
        <div className="mt-16"><ExpertiseExplorer /></div>
      </div>
    </section>
  );
}
