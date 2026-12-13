# Gallery Se7en

Gallery Se7en is a small, dependency-free online gallery that artists and curators can adapt for their own exhibitions. [Visit the live gallery](https://gallery-se7en.hardypistachio16.chatgpt.site).

## Run locally

From the repository root, run `python3 -m http.server 8000 --directory dist` and open `http://localhost:8000`. No accounts, build step, or external services are needed.

## Make it yours

Edit the exhibition title and introduction in `dist/index.html`, artwork and captions in `dist/gallery.js`, and colours and layout in `dist/gallery.css`. Serve the `dist/` folder on any static host. Artwork navigation works with the Previous/Next controls or the arrow keys; Escape closes the viewer.

## Project status

This is the initial release. The included exhibition uses original code-generated sample artwork and contains no RL ART or Artcomms files. Issues and pull requests are welcome for accessibility, browser compatibility, and exhibition setup.

## License

MIT. See `LICENSE`.

## Immersive exhibition (WebGL + Node.js)

The GitHub version includes a three-room walkthrough of the seven works in *Forms in Relation*. Use named artwork stops, Previous/Next, or the left/right arrow keys. Drag to look around and tap/click the framed works to select or inspect them. Each artwork stop can be shared using the address bar. The accessible artwork view stays usable without WebGL 2; reduced motion skips camera transitions.

```sh
npm ci
npm test
npm start
```

Use Node.js 22 or later. Visit [http://127.0.0.1:4173/immersive/](http://127.0.0.1:4173/immersive/). The original 2D exhibition is still at `/`. The older Python command serves the original static gallery; use Node for the immersive route so the browser can import the local, pinned Three.js files. No account, keys, or third-party requests are required.

[Exhibition precedents and design decisions](docs/experience-references.md)

## Browser regression checks

Run `npx playwright install chromium --only-shell` once, then `npm run test:webgl`.
The test starts and stops its own local Node server and verifies desktop WebGL rendering, camera controls, artwork navigation, the mobile-sized experience, and the no-WebGL fallback. Set `GALLERY_SCREENSHOTS` to a directory to retain desktop and mobile screenshots.

## Static hosting

Run `npm run build:static` after `npm ci` to create `public-build/` with the production pages and the two Three.js modules they need. Deploy that directory so it is served at the host root. The GPU work runs in the visitor's browser; a Node process is not needed on a static host. This command does not deploy anything.

[Technology choices for the next exhibition](docs/next-tech.md)

## Sculpture study: Tidal Fold

Open [http://127.0.0.1:4173/sculpture/](http://127.0.0.1:4173/sculpture/) to orbit the original three-ribbon study. Drag, use the three preset views, or focus the scene and use the arrow keys. The GLB is downloadable, and an illustration is available when WebGL is off. Node and the static build both generate the same GLB from `scripts/sculpture-model.mjs`.
