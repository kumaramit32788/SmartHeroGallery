import { GalleryItem, PageLayout } from '../types/gallery';

// prefer 16:9 for hero video (portrait)
const TARGET_RATIO = 9 / 16;

// find which video in the window is closest to target aspect ratio
const getBestVideoIndex = (items: GalleryItem[]) => {
  let bestIndex = -1;
  let bestDiff = Infinity;

  items.forEach((item, i) => {
    if (item.type === 'video' && item.aspectRatio) {
      const diff = Math.abs(item.aspectRatio - TARGET_RATIO);
      if (diff < bestDiff) {
        bestDiff = diff;
        bestIndex = i;
      }
    }
  });

  return bestIndex;
};


export function buildPages(
    items: GalleryItem[],
    opts?: { lookahead?: number }
  ): PageLayout[] {

    const lookahead = opts?.lookahead ?? 12;
    const list = [...items];
    const pages: PageLayout[] = [];

    while (list.length >= 3) {

      const window = list.slice(0, lookahead);
      const bestVideoIdx = getBestVideoIndex(window);

      let video: GalleryItem | undefined;

      if (bestVideoIdx !== -1) {
        video = list.splice(bestVideoIdx, 1)[0];
      }

      const images = list.filter(i => i.type === 'image');

      let rightTop: GalleryItem | undefined;
      let rightBottom: GalleryItem | undefined;

      if (images.length >= 2) {
        rightTop = list.splice(list.indexOf(images[0]), 1)[0];
        rightBottom = list.splice(list.indexOf(images[1]), 1)[0];
      }

      let left: GalleryItem;

      if (video && rightTop && rightBottom) {
        left = video;
      } else {
        left = list.splice(0, 1)[0];
      }

      if (!rightTop) rightTop = list.splice(0, 1)[0];
      if (!rightBottom) rightBottom = list.splice(0, 1)[0];

      pages.push({
        left,
        rightTop,
        rightBottom,
      });
    }

    return pages;
  }
  
