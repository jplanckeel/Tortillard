import { trad } from '../shared/langue.ts';
// Réduit une photo choisie par la famille. Redessinée, elle perd aussi la position GPS écrite par le téléphone.
export async function reduire(fichier: Blob, max: number) {
  const img = await createImageBitmap(fichier),
    k = Math.min(1, max / Math.max(img.width, img.height)),
    c = document.createElement('canvas');
  c.width = Math.round(img.width * k);
  c.height = Math.round(img.height * k);
  const x = c.getContext('2d')!;
  x.fillStyle = '#fff';
  x.fillRect(0, 0, c.width, c.height);
  x.drawImage(img, 0, 0, c.width, c.height);
  img.close();
  return c;
}
export const ILLISIBLE = trad`Cette photo ne peut pas être lue. Essaie avec une image JPEG ou PNG.`;
// 1 600 px : assez pour la moitié d'une page A4 imprimée, pour environ 400 Ko.
export async function photoAlbum(fichier: Blob) {
  const c = await reduire(fichier, 1600);
  return new Promise<Blob>((ok, non) =>
    c.toBlob((b) => (b ? ok(b) : non(new Error('photo vide'))), 'image/jpeg', 0.82),
  );
}
