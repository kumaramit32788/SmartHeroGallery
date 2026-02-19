const CDN_BASE = 'https://cdn.iamalive.app';
const PROCESSED_MOBILE_PREFIX = '/processed/mobile/';
const PREVIEW_PREFIX = '/processed/preview/';

const enc = (s: string) => (s ? encodeURIComponent(s) : '');

export const getImageSources = (src: string) => {
  const encoded = enc(src);
  return {
    preview: `${CDN_BASE}${PREVIEW_PREFIX}${encoded}`,
    processed: `${CDN_BASE}${PROCESSED_MOBILE_PREFIX}${encoded}`,
    original: `${CDN_BASE}/${encoded}`,
  };
};

export const getVideoSources = (src: string) => {
  const poster = `${src}.webp`;
  return {
    video: {
      processed: `${CDN_BASE}${PROCESSED_MOBILE_PREFIX}${enc(src)}`,
      original: `${CDN_BASE}/${enc(src)}`,
    },
    poster: {
      preview: `${CDN_BASE}${PREVIEW_PREFIX}${enc(poster)}`,
      processed: `${CDN_BASE}${PROCESSED_MOBILE_PREFIX}${enc(poster)}`,
      original: `${CDN_BASE}/${enc(poster)}`,
    },
  };
};
  