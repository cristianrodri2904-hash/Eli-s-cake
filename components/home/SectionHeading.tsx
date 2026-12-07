import { Reveal, SplitText } from "@/components/ui/Reveal";

export function SectionHeading({ eyebrow, title, script, text, center = true }: { eyebrow: string; title: string; script?: string; text?: string; center?: boolean }) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <Reveal effect="zoom">
        <span className="eyebrow">{eyebrow}</span>
      </Reveal>
      <h2 className="section-title mt-5">
        <SplitText text={title} />
        {script && (
          <Reveal effect="zoom" delay={0.25}>
            <span className="script shimmer-text block pb-2 text-5xl sm:text-6xl">{script}</span>
          </Reveal>
        )}
      </h2>
      {text && (
        <Reveal delay={0.35}>
          <p className="mt-4 text-base leading-relaxed text-plum-700/80 sm:text-lg">{text}</p>
        </Reveal>
      )}
    </div>
  );
}
