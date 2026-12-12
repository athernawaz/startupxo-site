# Startupxo site: rules for Claude

- Cloudflare Pages project `startupxo-site` deploys the `site/` folder on every push to `main` (no build command). Always rebuild `site/` before committing: `python3 -I build2.py site /tmp/preview.html`.
- Never commit draft or rejected posts. Only posts with `status: published` belong in `blog/posts/`.
- Corporate "we" voice. No personal career stories or PhD/academic content. Never mention TransformTrio.
- Every fact in a blog post links to its source. News must be from the last 7 to 10 days (except archive posts backdated to past events, which may only cite facts known at that date).
- Every published post needs a photo with real people, ideally Danish/Nordic startup or tech events (front matter image, image_alt, image_credit, image_license, image_source; the build fails without them). Allowed sources only: Unsplash or Pexels (free licence, not Unsplash+), Wikimedia Commons CC0/CC BY/CC BY-SA (visible credit is added automatically), or an official press kit that explicitly allows editorial use (license: press). Never use photos from news sites, LinkedIn, Facebook, event pages or Google Images without such a licence. Don't show people in a negative light or imply they endorse Startupxo, and don't caption a stock photo as a specific event or person unless the source page says so.
