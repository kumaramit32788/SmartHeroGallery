# Smart Hero Gallery

Hey! So this is a React Native app I built – it’s basically a horizontal gallery for images and videos. You get a list from an API, it turns that into “pages” (one big hero + two smaller items on the right), and you can scroll through them. Tap any item and it opens in fullscreen with prev/next and zoom for images. Pretty much a take-home assignment style project.

---

## What it does

- **Fetches gallery** from an API (horse riding experience or whatever the endpoint returns).
- **Builds pages** – each page has 3 items: 1 hero on the left, 2 stacked on the right. Only one video per page, and we try to pick the video closest to 9:16 for the hero.
- **Horizontal scroll** – swipe left/right through pages. There’s a little red “next” nudge on the first page and dots at the bottom so you know which page you’re on.
- **Progressive loading** – images load preview → processed → original (fallback if one fails). Videos same idea + poster image.
- **Fullscreen carousel** – tap any image or video and it opens in a modal. You can swipe or use ‹ › buttons. Images are zoomable (pinch/double-tap), videos are not.
- **Performance** – FlatList for the main scroll, we only play video on the visible page (pause when you scroll away), memo and stuff so it doesn’t re-render like crazy.

---

## How to run it

**Requirements:** Node (check `.nvmrc` – I used 22.11+), Yarn, Xcode (for iOS) / Android Studio (for Android), and for iOS you need CocoaPods.

```bash
# install deps
yarn install

# iOS – install pods first!!
cd ios && pod install && cd ..

# start metro
yarn start

# in another terminal
yarn ios      # for iPhone simulator
yarn android  # for Android emulator
```

If iOS build fails with “Pods-SmartHeroGallery.debug.xcconfig” missing, run `cd ios && pod install` again. I had that once and it was just pods not installed.

---

## Project structure (what’s what)

```
SmartHeroGallery/
├── App.tsx                 # Root – loads gallery, shows loading state, then SmartHeroGallery
├── src/
│   ├── Api/
│   │   └── galleryApi.ts   # Fetches from the API, returns data.gallery
│   ├── Types/
│   │   └── gallery.ts      # GalleryItem, PageLayout types
│   ├── hooks/
│   │   └── useGallary.ts   # useGallery() – fetch on mount, returns { gallery, loading }
│   ├── utils/
│   │   ├── buildPages.ts   # Turns flat list into pages (left, rightTop, rightBottom). 9:16 video pick logic.
│   │   ├── cdn.ts          # Builds CDN URLs – preview, processed, original for images & videos
│   │   └── FastImage.ts    # Re-export of react-native-fast-image (so we don’t get duplicate FastImageView on iOS)
│   ├── screens/
│   │   └── SmartHeroGallery.tsx  # Main screen – FlatList of pages, tiles, nudge, dots, fullscreen modal trigger
│   └── components/
│       ├── ProgressiveImage.tsx   # Image with preview → processed → original fallback
│       ├── ProgressiveVideo.tsx   # Video with poster, fallbacks, pause when not visible 
```

---

## How the important bits work

### API & data

- **API:** `GET https:
- Response has `data.gallery` – array of items with `src`, `type` (image/video), `aspectRatio`, `alt`, `_id`.
- We don’t transform the keys much; we just use that array.

### buildPages (the brain)

- Input: flat list of `GalleryItem[]`.
- Output: array of pages, each page = `{ left, rightTop, rightBottom }`.
- We use a “lookahead” (default 12 items). For each page we look at the next N items, find the **video whose aspect ratio is closest to 9/16** (that’s 0.5625), pluck it for the hero if we can, then fill the two right slots with the next two images (or whatever’s left). So we get one video per page max, and we try to keep order roughly the same.
- There’s a comment in the code that says 16:9 – that’s wrong, it’s 9:16 portrait. I left it as a “dev mistake” for fun.

### CDN URLs

- Base: `https:`.
- For images: preview = `/processed/preview/{src}`, processed = `/processed/mobile/{src}`, original = `/{src}`. We `encodeURIComponent` the filename so special chars don’t break.
- For videos: same for the video file; poster is `{src}.webp` with the same three URL variants.

### SmartHeroGallery screen

- `useGallery()` gives us the list, then `buildPages(gallery)` gives pages.
- We also compute `flatData` = pages flattened to [left, rightTop, rightBottom, left, rightTop, …] so when you tap a tile we know the “global” index for the fullscreen carousel.
- Each **Page** has 3 **Tiles**. Each Tile is a TouchableOpacity – onPress we set `fullscreenIndex` and open the modal. So tap = open FullscreenGallery at that index.
- We track `currentPage` from scroll (onMomentumScrollEnd) so we can pause video when you’re not on that page and show the right dot.
- KeyExtractor uses the three `_id`s of the page so keys are stable (not just index).

### Fullscreen carousel

- When modal opens we pass `data={flatData}`, `index={fullscreenIndex}`.
- We use PagerView with `key={\`pager-${index}\`}` so when you open on item 5 we actually mount a fresh pager with `initialPage={5}`. Otherwise sometimes it would stay on 0.
- Prev/next buttons call `pagerRef.current.setPage(...)`. Images use ImageZoom (pinch/double-tap); videos are just Video with controls, no zoom.

## Tech stack

- React Native 0.84, React 19
- TypeScript
- react-native-fast-image (images), react-native-video (videos)
- react-native-pager-view (fullscreen carousel)
- react-native-image-pan-zoom (zoom in fullscreen)
- react-native-gesture-handler (wrapping the app)
- react-native-reanimated is in the project (was used for a carousel experiment; current fullscreen uses PagerView)

---

## Things I’d do better with more time

- Add unit tests for `buildPages` (only images, mixed videos, 9:16 pick, etc.).
- Prefetch next page’s images when you’re on page N.
- Maybe use Reanimated for the fullscreen carousel again if PagerView feels janky.
