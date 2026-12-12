# Startupxo site: rules for Claude

- Cloudflare Pages project `startupxo-site` deploys the `site/` folder on every push to `main` (no build command). Always rebuild `site/` before committing: `python3 -I build2.py site /tmp/preview.html`.
- Never commit draft or rejected posts. Only posts with `status: published` belong in `blog/posts/`.
- Corporate "we" voice. No personal career stories or PhD/academic content. Never mention TransformTrio.
- Every fact in a blog post links to its source. News must be from the last 7 to 10 days.
