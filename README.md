# Smart Hero Gallery

A React Native horizontal gallery that fetches media from an API, builds pages (one hero + two stacked items per page), and supports fullscreen carousel with zoom for images.

---

## Setup steps

**Requirements:** Node ≥ 22.11 (see `.nvmrc`), Yarn, Xcode (iOS) / Android Studio (Android). iOS also needs CocoaPods.

```bash
yarn install
cd ios && pod install && cd ..
yarn start
# In another terminal:
yarn ios      # or: yarn android
```

If iOS fails with missing `Pods-SmartHeroGallery.debug.xcconfig`, run `cd ios && pod install` again and rebuild.

---

## Page-building logic (order + 9:16 video choice)

**Location:** `src/utils/buildPages.ts`

- **Input:** Flat `GalleryItem[]` from the API.  
- **Output:** Array of pages; each page is `{ left, rightTop, rightBottom }` (one hero, two right slots). Exactly one video per page.

**How we preserve order and pick video:**

1. We work through the list in order. For each page we only look at the next **lookahead** items (default 12) so we don’t reorder the whole list.
2. **Video choice:** Among videos in that window, we pick the one whose `aspectRatio` is **closest to 9/16 (0.5625)** using `abs(video.aspectRatio - 0.5625)`; smallest value wins. Tie-break: first in the window.
3. **Fill the page:**  
   - If we have a chosen video and at least two images in the list, we put the video in **left** (hero) and the first two images in **rightTop** and **rightBottom**.  
   - If we don’t have two images, we still fill all three slots (video can go left or right as needed).  
   - Items are removed from the list as we use them, so we never reuse or skip items.
4. We repeat until fewer than 3 items remain. API order is preserved except for pulling the “best” video into the hero slot within the current lookahead.

---

## CDN fallback approach (preview → processed → original)

**Location:** `src/utils/cdn.ts` (URLs), `ProgressiveImage.tsx` / `ProgressiveVideo.tsx` (loading).

**Base:** `https://cdn.iamalive.app`  
**Paths:**  
- Preview: `/processed/preview/{encodedSrc}`  
- Processed (mobile): `/processed/mobile/{encodedSrc}`  
- Original: `/{encodedSrc}`  

Filenames are passed through `encodeURIComponent` so special characters don’t break URLs.

**Images:**

1. Start with **preview** URL.  
2. On load error → switch to **processed**.  
3. On error again → switch to **original**.  
No HEAD requests; we just try loading and fall back on error.

**Videos:**

- **Video file:** Same chain: try **processed**, on error use **original**.  
- **Poster (thumbnail):** Poster filename is `{src}.webp`. Same three URLs (preview → processed → original) for the poster; we try preview first and fall back on error.  
- Poster is shown while the video loads; if playback fails we show a “Tap to retry” overlay and keep the poster.

---

## Performance notes

- **FlatList (main gallery):**  
  - `horizontal`, `pagingEnabled`, `getItemLayout` with fixed `PAGE_WIDTH` so scroll position and layout are computed without measuring.  
  - `removeClippedSubviews` to unmount off-screen items.  
  - `windowSize={3}`, `maxToRenderPerBatch={2}`, `initialNumToRender={2}` to limit how many pages are mounted and rendered at once.  
  - `keyExtractor` uses stable keys from the three item `_id`s per page (not index) so list updates don’t cause unnecessary re-mounts.

- **Memoisation:**  
  - `Page` is wrapped in `React.memo`.  
  - `pages` and `flatData` are built in `useMemo` depending on `gallery`.  
  - Callbacks (`onTilePress`, `onMomentumScrollEnd`, `goNext`) use `useCallback` so children don’t re-render from new function references.

- **Viewability / video:**  
  - We track the current page index from `onMomentumScrollEnd`.  
  - Each tile receives `isPageVisible={index === currentPage}`.  
  - Video only plays when its page is visible; when not visible we show the poster (and on iOS we can disable native Video entirely via a flag to avoid crashes). So at most one video plays at a time and we avoid extra decode/render work off-screen.

- **Fullscreen:**  
  - Fullscreen carousel uses PagerView; we only mount it when the modal is open and use a key so the correct initial page is shown when opening on a specific item.

---

## What you would improve with more time

- **Unit tests for `buildPages`:** Only images; multiple videos with different aspect ratios; missing `aspectRatio`; long lists and lookahead behaviour; one video per page and 9:16 choice.
- **Prefetch:** When the user is on page N, prefetch images (and optionally posters) for page N+1 (and maybe N+2) so the next page feels instant.
- **Viewability API:** Use FlatList’s `onViewableItemsChanged` with a threshold (e.g. 60%) to set the current page and pause video, instead of only `onMomentumScrollEnd`, so video pauses as soon as the page is mostly off-screen.
- **Fullscreen carousel:** Try Reanimated-based horizontal scroll for the fullscreen modal if PagerView feels laggy on lower-end devices.
- **Error/empty states:** Loading and error states for the gallery; empty state when the API returns no items; retry for failed media.
- **Accessibility:** Labels and roles for tiles and carousel controls; support for reduced motion if needed.
