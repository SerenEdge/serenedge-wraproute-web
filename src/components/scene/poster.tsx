import { getImageProps, type StaticImageData } from "next/image";

/** One picture per shape of the hero, since the scene frames its subject differently in each. */
export type PosterImages = {
  tall: StaticImageData;
  tablet: StaticImageData;
  laptop: StaticImageData;
  wide: StaticImageData;
  /** Where the subject stands across the picture, so it lines up with the scene. */
  focus: string;
};

const FLAT = "(max-width: 1023px) and (orientation: landscape) and (max-height: 500px)";

/** The scene's own first frame, there at once while the scene itself is being built. */
export function Poster({ tall, tablet, laptop, wide, focus, shown }: PosterImages & { shown: boolean }) {
  const props = (src: StaticImageData) => getImageProps({ src, alt: "", sizes: "100vw", loading: "eager", fetchPriority: "high" }).props;
  return (
    <picture className={`pointer-events-none absolute inset-0 z-10 transition-opacity duration-500 ease-route ${shown ? "opacity-100" : "opacity-0"}`}>
      <source media={`(min-width: 1280px), ${FLAT}`} srcSet={props(wide).srcSet} sizes="100vw" />
      <source media="(min-width: 1024px)" srcSet={props(laptop).srcSet} sizes="100vw" />
      <source media="(min-width: 640px)" srcSet={props(tablet).srcSet} sizes="100vw" />
      <img {...props(tall)} alt="" style={{ objectPosition: focus }} className="size-full object-cover" />
    </picture>
  );
}
