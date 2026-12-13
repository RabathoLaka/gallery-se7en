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
