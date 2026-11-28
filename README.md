# Arihant Public School website

Static website for Arihant Public School, Chhanera (New Harsud), Khandwa, Madhya Pradesh.
No build step and no dependencies: just upload the files.

## Files

| File / folder | What it is |
|---|---|
| `index.html` | The page content (all slides, application page, photo viewer, footer) |
| `style.css` | All styling |
| `script.js` | Scrolling slides, photo zoom viewer, menu, application form |
| `images/` | Every photo and the school logo |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are |

Keep these files together in the same folder. The page needs an internet connection only for the Google Fonts.

## Put it online with GitHub Pages

1. Create a new repository on GitHub.
2. Upload everything in this folder (keep the `images` folder).
3. Go to **Settings -> Pages**, choose **Deploy from a branch**, select the `main` branch and the `/ (root)` folder, then **Save**.
4. After a minute the site is live at `https://YOUR-USERNAME.github.io/REPOSITORY-NAME/`.

## Common changes

- **Replace a photo:** put the new photo in `images/` with the same file name (for example `plantation-drive.jpg`).
- **Add an event photo:** copy one `<button class="shot">...</button>` line inside `<div class="events">` in `index.html` and change the file name and caption.
- **Social links:** in `index.html`, find `data-soc="instagram"`, `data-soc="youtube"` and `data-soc="facebook"` and change the `href`.
- **Phone numbers and email:** search `index.html` for `tel:` and `mailto:`.
- **WhatsApp number for applications:** in `script.js`, change `SCHOOL_WA` (country code first, no plus sign, for example `919039317351`) and `SCHOOL_MAIL`.

## About the admission form

The site has no server. When a parent presses **Review application**, the details are shown and can be sent to the school through WhatsApp or email, or copied. Nothing is stored on the website.
