# Startupxo website

Source for https://startupxo.dk, deployed by Cloudflare Pages from the `site/` folder on every push to `main`.

- `content.py`: page text. `build2.py`: renderer. `style.css` and `blog.css`: styles.
- `blog/posts/YYYY-MM-DD-slug.md`: blog posts (front matter `status: published` to go live). See `blog.py` for the format.
- Rebuild before committing: `python3 -I build2.py site /tmp/preview.html`
- `playgalli/`: the games website, https://playgalli.com, its own Cloudflare Pages project.
