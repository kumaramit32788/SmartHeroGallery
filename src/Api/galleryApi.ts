import { GalleryItem } from '../types/gallery';

const API =
  'https://dev.iamalive.app/api/destinations/experience/learn-horse-riding-and-trot-down-a-private-forest-trail?fields=gallery';

export const fetchGallery = async (): Promise<GalleryItem[]> => {
  try {
    const res = await fetch(API);
    const json = await res.json();

    return json?.data?.gallery ?? [];
  } catch (e) {
    console.log('Gallery API Error', e);
    return [];
  }
};
