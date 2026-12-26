# COSMOS · A journey through scale

Explore the universe from Earth outward, then change the physics and see what happens.

[Open COSMOS](https://cosmos-explorer-delta-three.vercel.app/) · [Launch an orbit](https://cosmos-explorer-delta-three.vercel.app/#laboratory) · [Explore spacetime](https://cosmos-explorer-delta-three.vercel.app/#spacetime)

![Earth above the ten-stop scale navigator in COSMOS](screenshots/earth.png)

## Why COSMOS?

A light-year is easy to define and difficult to picture. A single linear map large enough to show our neighbouring galaxies would shrink Earth to an invisible point. COSMOS connects ten changes of scale with scroll-driven camera motion, measurements and interactive experiments. The labels give physical quantities while the drawings use enlarged bodies and compressed distances where needed.

## Try it

1. Choose **Begin journey**. Scroll outward from Earth or select a stop on the scale. In the Solar System, select a planet, inspect its measurements and open a moon.
2. Open **Learn → Journey**. Pick a thumbnail to see the scale, rotate the illustration and follow its experiment link. The Field Guide offers 12 chapters alongside a timeline and glossary.
3. In **Gravity & orbits**, compare circular and escape launches. Change the speed or stellar mass and watch the trajectory respond.
4. In **Space & time**, follow a ray past the Sun. Compare the clocks using the numerical lag. The visible bend and grid distortion are exaggerated for clarity.

| Gravity & orbits | Space & time |
| --- | --- |
| [![Orbital plane, velocity and gravity controls](screenshots/orbits.png)](screenshots/orbits.png) | [![Light path and two clocks near the Sun](screenshots/spacetime.png)](screenshots/spacetime.png) |

The eight experiences also cover light travel time, nearby galaxies, stellar evolution, black holes, cosmic history and a physics studio. Try changing the initial stellar mass or following a simulated fall toward Sagittarius A*.

## Run locally

Use Git, Python 3.9+ and a modern browser with WebGL 2 enabled for the detailed models. On Windows, `py -3` can replace `python`. On macOS or Linux use `python3` if needed.

```sh
git clone https://github.com/Bharath-vinayagam/cosmos-explorer.git
cd cosmos-explorer
python -m http.server 8176 --bind 127.0.0.1 --directory dist
```

Open [localhost](http://127.0.0.1:8176/) and stop the server with Ctrl+C. Use HTTP so modules, workers and data requests load from a common origin.

There is no package installation, build step, database, application API or environment configuration. The browser loads the checked-in files directly. Node.js 22+ is only needed for the tests below.

## How the application works

```mermaid
flowchart TD
  Host[Static host] --> Entry[index.html and CSS]
  Entry --> Journey[cinema.js and cosmos.js]
  Entry --> Labs[destiny.js and simulation scripts]
  Entry --> Guide[learn.js and lab25.js]
  Input[Scroll, touch, keyboard and controls] --> Journey
  Input --> Labs
  Input --> Guide
  Catalog[Planet, moon and galaxy records] --> Journey
  Catalog --> Guide
  Maps[Textures and terrain worker] --> Journey
  Data[WMAP data and telescope images] --> Guide
  Journey --> Models[On-demand Three.js and GLTFLoader]
  GLB[Local GLB models and Draco decoder] --> Models
  Models --> View[Canvas and WebGL scenes]
  Journey --> View
  Labs --> View
  Guide --> View
  Guide <--> Prefs[Browser localStorage]
  View --> Output[Interactive scenes, labels and measurements]
```

| Component | Role |
| --- | --- |
| HTML, CSS and browser JavaScript | The entry page loads ordered deferred scripts. URL fragments such as `#laboratory` select experiences. Several scripts share global bindings, so load order matters. |
| Canvas 2D and WebGL | Draw labels, textured spheres, trajectories and deep-space scenes. A worker processes gaps in the Titania and Triton maps with a main-thread fallback. |
| Three.js and Draco | A dynamic import opens the detailed ISS, Hubble, Phobos and Deimos renderer. The import map points to the local Three.js distribution. |
| Catalogues and measurements | Planet entries in [planets.js](dist/planets.js) include semimajor axis in AU, eccentricity, orbital period in days and diameter in kilometres. The guide combines local observations with computed values. |
| Browser storage | Guide settings, recent activities and quality preferences stay in the browser. Clearing site data removes them. |

## Repository map

```text
.
├── .openai/hosting.json       Static publishing configuration
├── .gitignore
├── LICENSE
├── README.md
├── dist/                      Maintained application source and public assets
│   ├── index.html             Entry page, import map and source credits
│   ├── *.css                  Journey, experience and guide styles
│   ├── cinema.js, cosmos.js   Opening sequence and scale navigation
│   ├── destiny.js             Experience routes and controls
│   ├── learn.js, lab25.js     Learning guide and experiments
│   ├── *.js                   Catalogues, physics and scene renderers
│   ├── *.jpg, *.png           Maps and observations
│   ├── *.glb, wmap9.bin       Models and microwave sky sample
│   └── vendor/                Three.js, loaders, Draco and notices
├── screenshots/               Three captures from the running application
└── tests/release.test.cjs     Node regression tests
```

## Verify changes

Run from the repository root with Node.js 22 or later.

```sh
node --test tests/release.test.cjs tests/guardrails.test.cjs
```

The tests check local references, model headers, microwave data size, orbital regimes and the expansion calculation. They isolate numerical routines from the browser scripts. Update those boundaries if the functions move.

For a visual check, run the local server, open a planet and its moon, change the orbit preset, and compare clocks. Repeat at a narrow phone width. Check that all ten Journey cards update the progress indicator and that experiment links open the expected guide topic.

See the [quality guide](quality/README.md) for Chrome checks, report interpretation and manual release checks.

## Deployment

Vercel automatically deploys pushes to `main` from this GitHub repository to the [production site](https://cosmos-explorer-delta-three.vercel.app/). The [Vercel configuration](vercel.json) publishes the contents of `dist/` after the static checks pass.

Run `node --test tests/release.test.cjs tests/guardrails.test.cjs` before pushing. After the push, check the Vercel status on the GitHub commit and confirm that the production deployment lists the same commit ID.

For other static hosts, publish only the contents of `dist/`. Preserve subdirectories and file names. Serve JavaScript modules with a JavaScript MIME type and WebAssembly as `application/wasm`. Test the model viewer and refresh a fragment link after publishing.

## Scientific scope and next steps

- The orbit lab treats the moving body as a test particle around one fixed star. It omits other planets and relativistic corrections.
- Galaxy shapes, missing terrain, stellar timelines and the cosmic web include illustrations. The curved grid is an analogy. The Field Guide's WMAP view uses separate observation data.
- Detailed rendering depends on browser graphics support. A failed model or sky-data load can leave the corresponding view without a clear error message.
- Priorities for future work include visible load failures, automated browser checks across screen sizes and a per-asset provenance inventory.

## Credits and licensing

Created by [Bharath Vinayagam](https://github.com/Bharath-vinayagam). The [MIT license](LICENSE) covers original COSMOS code only. Third-party code, maps, models, observations and their reproduction in screenshots retain their respective terms.

- [Three.js notice](dist/vendor/LICENSE) and [Draco notice](dist/vendor/libs/draco/LICENSE).
- [Solar System Scope](https://play.solarsystemscope.com/textures/) planetary maps under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), adapted for spherical projection and lighting.
- [Object-specific credits](dist/destinations.js) include NASA, Michael D. Carbajal, DigitalSpace Corporation, JPL-Caltech, USGS and the Space Science Institute.
- [Chandra Crab Nebula observations](https://chandra.harvard.edu/photo/2017/crab/more.html), [WMAP](https://lambda.gsfc.nasa.gov/product/wmap/dr5/ilc_map_get.html) and [SPARC](https://astroweb.cwru.edu/SPARC/) are cited in the Field Guide.

Consult the individual sources before redistributing media. Further references appear in **Model & sources** and the individual experiments.
