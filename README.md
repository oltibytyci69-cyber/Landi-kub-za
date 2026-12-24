# LANDI Group website

A plain HTML site. No build step and nothing to install: the files here are the website.

## Put it online with GitHub Pages

1. On GitHub, create a new **public** repository, for example `landi-group`.
2. Choose **uploading an existing file**.
3. Open this folder, select everything **inside** it, and drag it into the page. `index.html` must sit at the top level of the repository, not inside another folder.
4. Press **Commit changes**.
5. Go to **Settings > Pages**. Under **Branch** choose `main` and `/ (root)`, then **Save**.
6. After a minute or two the site is at `https://YOUR-USERNAME.github.io/landi-group/`.

To use landi-k.com, enter it under **Settings > Pages > Custom domain** and follow GitHub's DNS steps.
The picture shown when the link is shared points to landi-k.com. For another address, change `og:image` near the top of `index.html`.

## Change things

- **Albanian text:** in `index.html`.
- **English text:** in the `data-en="..."` next to each Albanian text.
- **Opening slides, project names, form messages:** the lists at the top of `assets/main.js`.
- **Photos:** `assets/photos/`. Each photo has a full version and a `-720` version (720 px wide). Five also have a large `-xl` version for sharp screens. Replace every version and keep the names.
- **Marked details on photos:** each `<span class="pin" style="left:..;top:..">` in `index.html` is one point on the photo.
- **Colors:** first lines of `assets/style.css`.
- **Logo:** `assets/logo/`, in white and black versions.

## Files

- `index.html`, `404.html`
- `assets/main.js`: language, photo viewer, scrolling, opening, contact form
- `assets/scene.js`: the 3D "how a surface is laid" section. It uses three.js 0.170, stored in `assets/vendor/`, and loads only when a visitor gets near it.

Visitors who turn off motion on their device get a still version. The email form opens the visitor's own email app, because a GitHub Pages site cannot send email itself.
