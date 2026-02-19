import { useEffect, useState } from 'react';
import { fetchGallery } from '../Api/galleryApi';
import { GalleryItem } from '../types/gallery';

export const useGallery = () => {
  const [gallery, setGallery] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const loadGallery = async () => {
    setLoading(true);
    const data = await fetchGallery();
    setGallery(data);
    setLoading(false);
  };

  useEffect(() => {
    loadGallery();
  }, []);

  return { gallery, loading };
};
