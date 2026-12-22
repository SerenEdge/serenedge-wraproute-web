import { container, heading } from "./ui";

type Step = { title: string; body: string };

/** Numbered process cards; the last step is the payoff, so it is inverted. */
export function Steps({ title, steps }: { title: string; steps: Step[] }) {
  return (
    <section id="how" className={`${container} flex flex-col gap-10 py-24`}>
      <h2 className={`${heading} max-w-[18ch]`}>{title}</h2>
      <ol className="flex flex-wrap gap-4">
        {steps.map((step, index) => {
          const last = index === steps.length - 1;
          return (
            <li
              key={step.title}
              className={`flex flex-[1_1_240px] flex-col gap-3 rounded-[20px] border-2 border-ink p-6 ${last ? "bg-ink text-white" : "bg-white"}`}
            >
              <span className="flex size-11 items-center justify-center rounded-full border-2 border-ink bg-yellow font-display text-xl font-extrabold text-ink">
                {index + 1}
              </span>
              <strong className="font-display text-2xl font-bold leading-[1.15]">{step.title}</strong>
              <span className={`text-[17px] leading-normal ${last ? "text-mist" : "text-asphalt"}`}>{step.body}</span>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
