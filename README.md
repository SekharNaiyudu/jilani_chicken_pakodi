# Jilani Chicken Pakodi — cinematic website

A standalone, responsive static website inspired by the supplied animated food showcase reference. No Higgsfield integration or subscription, no runtime AI, no npm dependencies, no external asset CDN. All six dishes and floating ingredients use the generated transparent artwork converted to WebP. Animation uses layered CSS transforms, JavaScript and pointer events (not actual 3D models or a generated film). Food imagery is illustrative.

## Run on Windows
1. Extract the ZIP.
2. Open `index.html` in Chrome or Edge, or open the folder in VS Code and use Live Server.
3. Alternatively, with Python installed, open a terminal in the folder and run `python -m http.server 8000` then open http://localhost:8000.

## V2 improvements
- Persistent food plate carousel with directional depth, scale and rotation transitions instead of swapping image sources.
- Drag feedback, queued arrow/dot navigation and staggered scroll reveals for every menu item and subsequent sections.
- All animations have reduced-motion alternatives.

## Controls
- Click arrow buttons or dots, drag left/right on the showcase, swipe on touch, or use left/right arrow keys while the showcase has keyboard focus.
- Desktop pointer parallax and floating ingredient animation. Motion is reduced for users who request reduced motion.
- Full menu, Tuesday/Friday special, brand story, hours and directions.

## Business configuration
- The public bulk-order phone and WhatsApp number are configured in `index.html` as +91 6281435487. Update both links and the structured data if this changes.
- If menu prices or product copy change, update the static menu and JSON-LD in `index.html`, the `dishes` data in `script.js`, and the special feature where applicable.
- V3 uses the exact Google Maps place link supplied by the owner, and links to the supplied Instagram and YouTube profiles. External links open in a new tab. No external embeds or trackers.

## Deploy
Host the folder as a static site using any static host. For Vercel, upload/import the project folder, choose framework preset **Other**, leave build command blank, and use the root as output. Check the current commercial-use terms of your chosen hosting plan. No live deployment has been made.

## Files
- index.html — page structure
- style.css — responsive visual design and animations
- script.js — carousel, menu data, contact configuration
- assets/ — optimized generated food and ingredient imagery

## V3 improvements
- Animated location finale with floating ingredients, glowing clock ring and staggered social cards.
- Direct Google Maps place link, Instagram and YouTube profile links.
- Existing V2 menu and carousel retained.


V4 update: Added animated smoke rising from the three visible showcase plates in the hero carousel.

V5: EN / తెలుగు language selector, selective Telugu dish names, section headings, menu labels and address. Preference saved locally where supported. Existing plate smoke nodes are preserved during carousel initialization.

V6: Bilingual bulk-order contact card with tap-to-call number 6281435487.


V7 update: Added WhatsApp bulk-order CTA, Google Reviews CTA, richer SEO meta tags and LocalBusiness structured data.

V8: Compact contact hub, one tap-to-call number, WhatsApp and small social/review links. Removed duplicate contact actions and unconfirmed closing time from structured data.

## V9 — final SEO preparation
- Stable, visible business-name H1 in the existing brand lockup; carousel headings retain the same styling.
- All six menu items/prices present in initial HTML, even before JavaScript loads. Language switching continues to work.
- Improved title/description, bilingual brand keywords, location, menu structured data and social preview image. No invented closing hours or ratings.
- robots.txt allows crawling. The final sitemap and absolute canonical must use the actual public URL; no guessed domain is published.

### Launch checklist
1. Choose and confirm your real public HTTPS site URL. Open VS Code terminal inside the folder containing index.html, then run `node setup-seo.cjs` followed by your real HTTPS homepage URL (Node.js required only for this one-time configuration, not for serving the website). This generates sitemap.xml and updates canonical, robots.txt, social sharing metadata and the business schema. If you only get a URL after your first deployment, run the command afterwards and redeploy. Rerun if changing to a custom domain.
2. Open the live homepage, `/robots.txt` and `/sitemap.xml` to check they return HTTP 200 and reference the same final URL.
3. Open https://search.google.com/search-console/ and add a URL-prefix property matching the live URL. Verify ownership (e.g., Google-provided HTML verification file or meta tag). Upload the actual verification file or insert the actual verification tag, if required; never use a fabricated token.
4. Submit `sitemap.xml` in Search Console → Sitemaps. Inspect the live homepage URL and request indexing. Monitor indexing status; Google decides when/if a page is indexed and ranks it.
5. Sign into the account managing the verified Google Business Profile. Edit profile → Contact → Website, enter the final website URL, then save. Google may review the edit. Check that the link appears on the business listing.
6. Add the final website URL to Instagram and YouTube profiles, if desired.

Reference: https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap
https://developers.google.com/search/docs/crawling-indexing/consolidate-duplicate-urls
https://developers.google.com/search/docs/crawling-indexing/ask-google-to-recrawl

## V10 — Cinematic cooking experience

The five supplied AI-generated cooking clips are joined in their intended order into `assets/video/pakodi-making.mp4` (46.125 seconds, 960×540 H.264, silent, fast-start MP4 with frequent keyframes for seeking). Original 720p uploads are not duplicated in the site. The section follows the hero and ticker, before the full menu. Scroll forward/backward to scrub, use the five chapter buttons to jump, or select Skip to menu. Telugu language selection updates the chapter headings and labels. Reduced-motion visitors and browsers that cannot initialize scroll scrubbing retain a normal video with controls. No external animation library or backend is required.

Use VS Code Live Server or a static host supporting byte-range MP4 requests for best seeking performance. The website does not autoplay audio. All previous SEO settings remain; run `node setup-seo.cjs https://YOUR-REAL-PUBLIC-DOMAIN` after confirming the final deployment URL (replace the example). Google Search Console and Business Profile linking remain post-deployment steps.

### V11 full-screen cooking update
The cooking video fills the viewport edge to edge with `object-fit: cover`. Headings, scene labels and progress controls overlay the film. Portrait screens crop the sides of the original 16:9 footage. Scroll scrubbing, chapter links, language selection, skip link and SEO configuration are retained. Reduced-motion mode retains native video playback controls.

## V12 — Responsive cooking video
Five newly supplied portrait clips are combined into `assets/video/pakodi-making-mobile.mp4` (540 × 960, H.264, 24 fps, 41.833 seconds, silent, fast-start). On portrait viewports up to 760 CSS px, the cooking section uses this video and its matching poster; all other viewports use the unchanged landscape film. Only one selected film is requested on initial load. Changing the viewport across the breakpoint switches sources. The mobile video uses contain on a full-screen black canvas to avoid cropping; black margins may remain on taller or shorter phones. Chapter times are independent: 0, 10, 17.9167, 25.8333, 33.8333 seconds. Scroll scrubbing, captions, language switching, and V9 SEO setup are preserved.

V16: Replace scroll-seeking and canvas with native muted looping HD MP4 playback while the full-screen section is visible. Free page scrolling, manual play/pause and chapter buttons. No HD frame atlas required. Only the current device video loads. Delete old assets/frames from previous versions. Production SEO configured. Preserve your Google verification files and .git directory when updating.


## V17 — 25-second corrected cinematic films
Both desktop and mobile are rebuilt directly from the five original source clips (not the V16 composite). Each chapter is exactly 5 seconds; total duration is 25 seconds at 24 fps. Native playback, responsive source selection, and production SEO remain unchanged. MP4 assets are fast-start H.264 with original 720p dimensions and capped bitrates. No image sequence or continuous scroll seeking. Replace existing files while preserving .git and any Google verification files.


V18 update: Shortened desktop and mobile cooking videos to 15 seconds total, using 3-second best moments from each of the 5 scenes.
