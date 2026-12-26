# COSMOS quality checks

Use Node 24 and installed Chrome. Run from the repository root.

```sh
npm ci --prefix quality --ignore-scripts
node quality/run.cjs
node quality/run.cjs --live
```

Open .quality/local/report.html or .quality/live/report.html. Both runs check the static files in this checkout. Only the browser target changes. Local routing serves files directly to Chrome. It does not measure CDN speed. Keep results outside dist. GitHub Actions saves a seven-day report artifact on pushes and pull requests. Anyone with repository access may see these artifacts. Use synthetic data only.

## Release decisions

Vercel runs the two Node test files before publishing dist. The browser job is independent. To require it before merging, set the quality check as required on main and use pull requests. A direct push can deploy before Chrome finishes. Any test failure blocks its own job, regardless of the weighted pass rate.

The percentage is a weighted fraction of passing checks by category. It does not certify scientific accuracy, cinematic quality, hardware performance or WCAG compliance. The browser suite checks sampled Earth pixels, captures reference images, checks navigation and horizontal overflow, samples video playback and runs axe on the landing and film pages. Serious and critical axe findings fail the job. Other findings require review. Read tests.txt for static failures. If a model or stream changes, independently verify the new values before changing fixtures.

## Before releasing significant changes

- Verify changed science claims against the linked primary sources. Check units, scale exaggeration, uncertainty, observation versus reconstruction and consistency across Journey, Learn and narration. Ask a new viewer to explain the concept and a domain reviewer to check assumptions.
- Compare the report images with the last approved release. Rotate and zoom on actual Android and iOS hardware. Check dark surfaces, texture seams, camera motion and reduced motion. Try keyboard-only navigation, screen readers, landscape and enlarged text.
- Repeat cold and warm loads on a fixed device and network. Investigate texture readiness above five seconds, sustained rates below 30 fps or heap growth after repeated tours. The short Chrome sample includes automation overhead. It cannot establish a memory leak.
- Play both edits end to end, check narration and captions, interrupt the connection, retry and test automatic quality recovery. Segment checks verify structure, not every decoded frame.
- Review dependency changes and browser CSP diagnostics. The additional policy is report-only. Check production response headers and GitHub commit status after deployment. If necessary revert the offending commit and rerun the checks.

### Initial texture comparison

Run `node quality/textures.cjs 0d894db` in a full checkout with the baseline commit. It serves both builds on loopback, substitutes the original changed files from Git and opens fresh Chrome contexts. Each viewport gets three paired samples with the middle pair reversed. Compare median full-layer times, map bytes and texture request counts in .quality/textures.json. The simulated link has 40 ms latency and 12 Mbps download throughput. This isolates startup from CDN variability. Buffer bytes exclude GPU and other process memory. The test checks exact decoded Earth layer bytes, moon terrain completion, cache trimming and reloading. The main browser job also checks the initial six-map, 48 MiB budget.
