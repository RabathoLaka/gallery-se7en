# Gallery Se7en: spatial exhibition references

## From reference to interaction

| Reference | What the source shows | What Se7en uses |
| --- | --- | --- |
| [The Met × Atopia](https://www.metmuseum.org/ja/press-releases/vr-atopia-2025) | Individual immersive exhibitions, from Egyptian architecture to an Oceanic collection in a distinct environment. | The rooms follow the exhibition’s curatorial themes rather than reproducing a physical museum. Threshold, Chromatic Field and Quiet Room use different wall colours and lighting. |
| [National Gallery Reframed](https://www.nationalgallery.org.uk/about-us/press-and-media/press-releases-archive/for-the-first-time-a-new-online-tour-shows-all-the-picture-displays-in-the-national-gallery) | A full tour and a separate highlights tour, with routes into detailed artwork viewing. | Seven named, linkable stops and a separate close-up viewer. No maze or requirement to navigate with a mouse. |
| [Mori Art Museum: Future and the Arts](https://www.mori.art.museum/en/digital/03/) | An exhibition walkthrough with a complementary curatorial explanation of selected works. | The stage and the interpretation sit together: the title and curatorial note stay visible beneath the scene and are also available in the 2D fallback. |
| [Wide VR: Massimo De Carlo VSPACE](https://www.widevr.com/solution/art-heritage) | A digital-native exhibition programme delivered through WebGL rather than as a set of conventional portfolio pages. | A continuous 3D room sequence built with simple, original geometry and framed art, without a large model download or a login. |

## Technical references

- [Three.js renderer documentation](https://threejs.org/docs/pages/WebGLRenderer.html) and [installation guide](https://threejs.org/manual/pages/installation.html). A version-pinned npm dependency is served locally by Node, without a CDN.
- [Node.js HTTP server](https://nodejs.org/api/http.html#httpcreateserveroptions-requestlistener). The server accepts GET and HEAD on a small route allowlist; it does not expose source control or a filesystem browser.

The references inform the visitor experience. No reference assets, models, textures, code, branding or audio are copied. The scenes render the existing seven Gallery Se7en digital studies. They contain no RL ART or Artcomms work.
