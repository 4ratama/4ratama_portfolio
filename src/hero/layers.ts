// Diorama layers, back to front (SPEC.md 5.2). At most 12 (SPEC.md 8.3).
// Placeholders are SVG until stage 5; real assets use the same names as .webp.
// Units are world units. The whole diorama fits in about 4 x 5.4 around the origin.

export interface Layer {
  file: string;
  // Plane width. Height follows the image's aspect ratio.
  width: number;
  x: number;
  y: number;
  // Depth: negative is further back.
  z: number;
  // Rotation around the view axis, in degrees.
  tilt: number;
}

const ext = 'svg';

export const layers: Layer[] = [
  { file: `diorama-01-back-paper.${ext}`, width: 4.0, x: 0, y: 0, z: -1.2, tilt: 0 },
  { file: `diorama-02-poster-blue.${ext}`, width: 1.8, x: -1.2, y: 1.2, z: -0.9, tilt: 5 },
  { file: `diorama-03-poster-pink.${ext}`, width: 1.6, x: 1.3, y: -1.3, z: -0.7, tilt: -6 },
  { file: `diorama-04-paper-torn.${ext}`, width: 3.0, x: 0.2, y: 0.6, z: -0.45, tilt: 3 },
  { file: `diorama-05-portrait.${ext}`, width: 2.8, x: 0, y: -0.3, z: 0, tilt: -2 },
  { file: `diorama-06-ticket.${ext}`, width: 1.8, x: -1.0, y: -2.1, z: 0.3, tilt: 7 },
  { file: `diorama-07-tape.${ext}`, width: 1.2, x: 0, y: 1.6, z: 0.45, tilt: -5 },
  { file: `diorama-08-sticker-name.${ext}`, width: 1.0, x: 1.5, y: 1.7, z: 0.6, tilt: 8 },
  { file: `diorama-09-sticker-no.${ext}`, width: 0.8, x: -1.6, y: 0.1, z: 0.75, tilt: -8 },
  { file: `diorama-10-doodle.${ext}`, width: 1.1, x: 1.5, y: -0.4, z: 0.95, tilt: 0 },
];

// Bounding box used to fit the camera to the screen.
export const bounds = { width: 4.4, height: 5.8 };

export const layerUrl = (file: string) => `${import.meta.env.BASE_URL}assets/diorama/${file}`;

// Name printed on the loading receipt: file name without the extension.
export const layerName = (file: string) => file.replace(/\.[a-z]+$/, '');
