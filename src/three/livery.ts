import { horizontal } from "@/components/logo-paths";
import type { Artwork } from "./kit";

const [LEFT, TOP, WIDTH, HEIGHT] = horizontal.viewBox.split(" ").map(Number);
/** Width of the logo for each unit of its height. */
export const LOGO_ASPECT = WIDTH / HEIGHT;

type Flip = { x: 1 | -1; y: 1 | -1 };

/** Prints the brand kit's logo around a centre, in the version made for the wrap's colour. */
export function printLogo(ink: CanvasRenderingContext2D, art: Artwork, x: number, y: number, width: number, flip: Flip = { x: 1, y: 1 }) {
  const scale = width / WIDTH;
  ink.save();
  ink.translate(x, y);
  ink.scale(scale * flip.x, scale * flip.y);
  ink.translate(-LEFT - WIDTH / 2, -TOP - HEIGHT / 2);
  for (const [part, color] of [["sticker", art.sticker], ["peel", art.peel], ["word", art.text]] as const) {
    ink.fillStyle = color;
    ink.fill(new Path2D(horizontal[part]));
  }
  ink.restore();
}

/** The kit's road: a dashed stripe with rounded turns that ends in one dot. */
export function printRoad(ink: CanvasRenderingContext2D, art: Artwork, points: [number, number][], width: number, turn = width * 1.5) {
  const path = new Path2D();
  const last = points[points.length - 1];
  path.moveTo(...points[0]);
  for (let i = 1; i < points.length - 1; i += 1) path.arcTo(...points[i], ...points[i + 1], turn);
  path.lineTo(...last);
  ink.save();
  ink.lineCap = "butt";
  ink.lineJoin = "round";
  ink.strokeStyle = art.stripe;
  ink.lineWidth = width;
  ink.stroke(path);
  ink.strokeStyle = art.fill;
  ink.lineWidth = width * 0.13;
  ink.setLineDash([width * 0.62, width * 0.48]);
  ink.stroke(path);
  ink.fillStyle = art.dot;
  ink.beginPath();
  ink.arc(...last, width * 0.82, 0, Math.PI * 2);
  ink.fill();
  ink.restore();
}
