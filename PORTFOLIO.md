# Kiran Lekkala’s portfolio

The source pages live in `_pages/` and use `_layouts/portfolio.html`. Edit the selected papers in `_data/selected_papers.yml`. The research page refers to them by ID. Contact details live in `_config.yml`.

## Private preview

Use a separate destination for Jekyll so the historical files in `_site/` stay intact. With the project’s Ruby dependencies installed, run the following commands from the repository root.

```sh
work="$(mktemp -d)"
bundle exec jekyll build --destination "$work/build"
python3 tools/offline_preview.py "$work/build" "$work/preview"
```

Open the printed path in a browser. Keep the exported files together. Local navigation, the résumé, the LiDAR viewer and the video work offline. External paper and profile links require internet access.

## Media

- The viewer in `assets/portfolio/viewer.js` draws three USCILab3D sweeps from `scans.js`. Each sample contains only sensor-relative XYZ points, rounded to centimetres. The first view also has a static fallback.
- The portrait, robotics photos and video come from the original site. The silent Beobot clip uses H.264 and has a WebM fallback. Both omit the original recording metadata.
- The site uses self-hosted Lato. Its license is alongside the fonts. The ICNC thumbnail is Figure 1 from Kiran’s [paper on language-guided video rendering](https://www.conf-icnc.org/2026/papers/p866-lekkala.pdf).
- The website résumé omits the phone number and unpublished patent details. Keep the public copy distinct from the sponsor résumé.

## Checks

Check the local build and the offline export at desktop and phone widths. Try the profile links, news disclosure, publication filter, paper links, and CV. On the projects page, test all three scans, keyboard rotation, the enlarged view and the Beobot video. Without JavaScript, the profile links, static campus image and full publication list should remain visible.
