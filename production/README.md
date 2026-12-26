# Here We Are

## Current release · native UHD

The 41 camera shots are rendered to 3840 × 2160 RGB buffers at 24 fps. The renderer uses projections, procedural layers, raster textures, simulated lighting and projected 3D particles. Source maps have individual resolutions. The biological sequences are animated illustrations of microbes, photosynthetic colonies and jellyfish. Galaxy positions, accretion, the microwave background colour range and gas motion are illustrative.

1. Run in this directory on Windows with the original audio in `../../cinema` and the scientific Python packages described below. The delivery scripts use Intel Quick Sync for H.264. Compile `zig cc -O3 -ffast-math -march=native -shared deep.c -o ../../cinema/motion9.dll` with Zig 0.13.
2. Run `node orbiter.cjs` with Playwright Core and Chrome installed to generate 168 transparent frames of the illustrative Mars orbiter. The WebGL camera renders the craft at its final pixel size. Run `python native.py test` and then `python native.py 0 41`. Each new shot uses the preceding shot's saved final frame. Resume at the first missing shot with the same ending index of 41.
3. Run `python soundtrack.py` with the existing 24 kHz stereo `mix.wav`. The new trailer score is synthesized independently of the narration. Each line in `trailer.txt` gives a shot number, trim start and duration in seconds.
4. Run `python deliver.py teaser feature`. This verifies the shot counts, trims clean trailer frames, builds the 3840 × 2160 masters and packages aligned 480p, HD, Full HD and UHD streams at 24 fps. The default working directory is `../../cinema/cut`. Set COSMOS_CUT for alternate staging and copy the probe folder there after generating it. The two-second segments share keyframe boundaries across qualities. Keep raw audio and intermediate files outside Git.
5. Publish the complete `dist` tree. Check both `film/teaser/auto.m3u8` and `film/uhd/auto.m3u8`, the manual quality settings, captions, closing action, chapter jumps, cinema mode and the direct MP4 fallback.

The impact, lensing, expansion and cell motion are visual models. The apparent sizes, timing, density contrasts and lighting are exaggerated for teaching. The observer and probe are illustrated silhouettes and the coastline is an imagined reconstruction.

The notes below document the earlier 720p release. Its renderer and upscaling scripts are retained for reference. Running the old master script would overwrite current web assets.

## Previous release

The public experience lives in `dist/film/`. Visit `/film/` from the site menu or Learn → Timeline. The homepage loads no film scripts or video. Static HTML, CSS and JavaScript share a single 41-shot JSON file. The MP4 uses one-second keyframes for seeking. The default film waits for a user gesture, so sound is optional and data is conserved. Read mode removes the movie source. Captions are English WebVTT. The scroll mode is local to the player. Seek with the time slider for keyboard access.

## Production

- `shots.txt` contains start second, subject, epoch, screen title and narration in order.
- `book.py` generates the [storyboard](Storyboard.md), viewer notes and subtitles. Each storyboard entry includes a proposed higher fidelity VFX pass. The film interprets these events through illustrations.
- `render.py` integrates spherical texture mapping, projected particles, synthetic light, camera travel and typography. `python render.py sample` creates reading frames. `python render.py` makes 41 silent clips at 24 fps. WIDTH defaults to 1280. A native 3840 render requires substantial compute and higher detail maps for close-ups.
- `score.py` creates the original stereo score, assembles seven dry speech sections and mixes the audio with automatic music attenuation. Narration was generated for this project. Keep the voice recordings and uncompressed masters outside the site.
- `master.py` assembles clips, encodes the web film and trailer, and produces local alternate formats. The UHD delivery copy is separately upscaled using Lanczos and paired with stereo PCM audio.
- Run from this folder on Windows with Python 3.11, Pillow, NumPy, SciPy, imageio-ffmpeg and the Georgia and Segoe UI fonts. The working folder is `../../cinema/` with v0.wav through v6.wav, mix.wav, score.wav and the numbered renders. For new narration follow the shot timestamps and adjust the opening trim to match the recording.
- Deploy the existing `dist` directory as static files on Vercel. No Python or media conversion is required on the server. Serve video/mp4 with byte ranges and text/vtt for captions. For a larger catalogue put multiple bitrates on a streaming CDN with range support and retain the illustrated fallback.

## Scientific interpretation

Times are rounded. Ages before the present use different reference points, named in the chapter labels. Today's observable diameter is a present-day distance across our horizon. Inflation and the Moon impact scenario have different kinds of evidence. Late stellar evolution and long-term extrapolations carry different uncertainties. The final alternative universes are independent hypotheses. The final return to Earth is a narrative device.

In addition to the per-shot references, see [CERN on matter and antimatter](https://home.cern/lhcb-experiment-observes-new-matter-antimatter-difference/), [NASA on stellar elements](https://nightsky.jpl.nasa.gov/media/documents/resources/SNUniverseWo.pdf#page=14), [Smithsonian on dinosaur extinction](https://www.si.edu/stories/could-dinosaurs-still-exist), and [NASA on cosmic scale](https://assets.science.nasa.gov/content/dam/science/astro/programs/exep/resources/presentations/files/CitiBank4_URS.pdf#page=68). See the project README for texture credits. All apparent sounds in space are illustrative.

## Limits and review

This cut is an educational animation at native 720p. The 1080p and UHD versions use the same source. The solar system layout, lensing, infall and filaments illustrate ideas without solving relativistic dynamics or a full gravitational simulation. Surface history, species, human progress and spacecraft are largely conveyed through narration and representative views of Earth, cells and Mars. The cells and marine animals use layered procedural art. The Sun and Carina are present-day examples. The Mars orbiter is a fictional study. Timing is compressed. Chapters crossfade between shots. The film does not simulate an uninterrupted physical camera path. Caption timings follow the planned phrases and may differ slightly from individual spoken words. A human narration pass, fully rendered surface sequences, physical device testing and audience testing remain desirable before treating this as a final documentary master.


## Documentary inserts

<span id="documentary10">Archival photography</span> · <a href="https://commons.wikimedia.org/wiki/File:A_Man_on_the_Moon,_AS11-40-5903_(21039130393).jpg">Apollo 11</a> by Neil Armstrong, NASA · <a href="https://science.nasa.gov/image-detail/amf-pia15985/">Carina Nebula</a> by NASA, ESA, M. Livio and the Hubble 20th Anniversary Team (STScI) · <a href="https://science.nasa.gov/resource/handle-shaped-prominence-on-the-sun/">Sun</a> by ESA/NASA/SOHO · <a href="https://science.nasa.gov/photojournal/andromeda/">Andromeda</a> by NASA/JPL-Caltech. Ultraviolet observations are shown in mapped colours.

The reference JPEGs retain their own terms. The Carina and solar inserts show modern examples, not observations of the first stars. The Apollo still is held from 182 to 185 seconds. The camera moves across a single GALEX mosaic, without predicting a collision. The old EVA model is no longer rendered. Cellular optics, disk brightness and lensing are illustrative.

## Playback checks

Test both full cuts with 4K selected. Delay a 4K segment by 16 seconds and check that the player resumes near the last time in Auto. Pausing, seeking and changing tabs must not trigger a quality change while paused. Verify the elapsed time and captions, test Cinema in landscape and portrait, and exit it with Escape. The trailer runs 864 frames and the film runs 7,440 frames.
