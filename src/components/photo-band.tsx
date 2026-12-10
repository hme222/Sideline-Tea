/* eslint-disable @next/next/no-img-element */
// A slim strip of one of the free photos, used here and there to break up a page.
// Decorative, so the image has no alt text. The credit sits right under the photo.
const PHOTOS = {
  field: {
    src: "/img/yardlines.jpg",
    credit: "Photo by James Hoey on Unsplash.",
  },
  laces: {
    src: "/img/laces.jpg",
    credit: "Photo by Dave Adamson on Unsplash.",
  },
  crowd: { src: "/img/crowd.jpg", credit: "Photo by James Hoey on Unsplash." },
} as const;

export function PhotoBand({ photo }: { photo: keyof typeof PHOTOS }) {
  return (
    <figure className="photo-band">
      <img src={PHOTOS[photo].src} alt="" />
      <figcaption className="credit">{PHOTOS[photo].credit}</figcaption>
    </figure>
  );
}
