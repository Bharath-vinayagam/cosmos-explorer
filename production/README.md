# Here We Are

## Current release · native UHD

The 41 camera shots are rendered to 3840 × 2160 RGB buffers at 24 fps. The renderer uses projections, procedural layers, raster textures, simulated lighting and projected 3D particles. Source maps have individual resolutions. The biological sequences are animated illustrations of microbes, photosynthetic colonies and jellyfish. Galaxy positions, accretion, the microwave background colour range and gas motion are illustrative.

1. Run in this directory on Windows with the original audio in `../../cinema` and the scientific Python packages described below. The delivery scripts use Intel Quick Sync for H.264. Compile `zig cc -O3 -ffast-math -march=native -shared deep.c -o ../../cinema/deep.dll` with Zig 0.13.
2. Run `python native.py test` and then `python native.py 0 41`. Each new shot uses the preceding shot's saved final frame. Resume at the first missing shot with the same ending index of 41.
3. Run `python deliver.py`. It checks each shot before concatenation, renders a trailer from the native shots and packages HD and UHD delivery files. Keep the uncompressed audio and local high bitrate master outside Git. The website serves the 4K movie as fragmented MP4 over HLS, with native HLS or the bundled hls.js light player. The 4K trailer uses a single MP4. HD and Scroll use 720p derivatives.
4. Publish `dist` including the complete `film/uhd` directory. Check that the playlist and its initialization and media segments load. Verify both video qualities, the last frame, chapter jumps and caption playback after deployment.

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

This cut is an educational animation at native 720p. The 1080p and UHD versions use the same source. The solar system layout, lensing, infall and filaments illustrate ideas without solving relativistic dynamics or a full gravitational simulation. Surface history, species, human progress and spacecraft are largely conveyed through narration and representative views of Earth, cells and Mars. The repeated cellular imagery is a placeholder for natural-history photography or detailed 3D biological reconstruction. Timing is compressed. Chapters crossfade between shots. The film does not simulate an uninterrupted physical camera path. Caption timings follow the planned phrases and may differ slightly from individual spoken words. A human narration pass, fully rendered surface sequences, physical device testing and audience testing remain desirable before treating this as a final documentary master.
