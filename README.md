# SITE BOYS CLUB — Website

The website for **SITE BOYS CLUB**, a small creative website studio from Cairo.
We build websites for brands that want to look big. *No clients. Only members.*

A clean static website — plain HTML, CSS and JavaScript, with smooth
animation from GSAP + Lenis (loaded from CDN). No build step, no framework,
nothing to install.

## Design

Light, calm and organized — matching the approved mockups:

- Warm bone / off-white background `#F4EFE8`, charcoal text `#1A1A1A`
- Light warm taupe cards `#E9E2D8` with thin soft borders and rounded corners
- Muted wine `#7A2E3A` used **only** as a small accent (the logo dot, one
  headline word per page, primary buttons and links)
- Logo: chunky lowercase **b.** in black with a wine dot, plus the
  `siteboysclub` wordmark

## Pages

| File           | What it is                                                        |
| -------------- | ----------------------------------------------------------------- |
| `index.html`   | Home — hero, Selected Work teaser, Services teaser, About teaser, Join band |
| `work.html`    | Selected Work — creative staggered browser-card showcase. The cards are **empty placeholders for now** ("Your project here" / "Coming soon"); real projects will be added later |
| `services.html`| Services — Website Drop, Store Drop, One-Pager Drop, 4-step process, FAQ. No prices anywhere |
| `about.html`   | About — "No clients. Only members.", our values, Members wall (001–004), Join band |
| `contact.html` | Join / Contact — application form (client-side validation, success card "YOU'RE ON THE LIST.") and "What happens next" |

Shared files: `styles.css` (all styling), `script.js` (join-band and
application-form handling — no backend; submissions are not sent anywhere yet)
and `animations.js` (the motion layer).

## Motion

Smooth and calm, matching the light design:

- **Lenis** for smooth scrolling, synced with GSAP's ticker
- **GSAP + ScrollTrigger** for the hero entrance and gentle fade-up reveals
  as sections and cards scroll into view, plus a subtle parallax on the
  Work showcase browser cards
- The nav gains a soft shadow once the page starts moving
- Safe by design: nothing is hidden in CSS, so if the CDN libraries fail to
  load the site stays fully visible; and if a visitor prefers reduced
  motion, no animation runs at all.

## Run it locally

Option 1 — Python's built-in server (from this folder):

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000> in your browser.

Option 2 — VS Code: open this folder and use the **Live Server** extension
("Go Live"), or simply open `index.html` in a browser.

Google Fonts (Space Grotesk / Cairo) is loaded from a CDN for nicer type;
offline, the site falls back to system fonts and still works.

## Workflow

This folder is the GitHub repository. Muse builds and pushes updates to it;
to get the latest version on your machine:

```bash
git pull
```

Then refresh the browser / restart Live Server to see the changes.
