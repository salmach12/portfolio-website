# Salma Choukrallah · Portfolio

A hand-designed, multi-page personal website, styled like a scrapbook (cream paper, polaroids, washi tape and postage stamps). No template, no framework.

**🔗 Live site:** [portfolioo.choukrallahsalma420.workers.dev](https://portfolioo.choukrallahsalma420.workers.dev)

![Home page of the portfolio](docs/screenshot.webp)

## About me

I'm a third-year Software Engineering student at Sichuan University (Chengdu, China), originally from Morocco. I'm most interested in frontend development and in where design and code meet.

## Pages

| Page | What's on it |
| --- | --- |
| **Home** | Intro, a lily with scattered polaroids that drift with the mouse |
| **About** | My story, and the four languages I speak shown as postage stamps |
| **Code** | A working terminal, my projects, research and achievements, styled as retro desktop windows |
| **Music** | Favourite artists as vinyl records, plus a cassette that opens my playlist |
| **Books** | A bookshelf; click a book to read my note on it |
| **Photos** | A polaroid wall; hover a photo for the memory behind it |
| **Films** | My top four films |
| **Contact** | Email, GitHub, LinkedIn and my CV |

## Features

- **Interactive terminal** (Code page): commands with a typewriter effect, quick-command buttons, command history (↑ / ↓) and Tab autocomplete
- **Working window buttons**: minimise, zoom and a "can't close this one" wiggle
- **Scroll animations**: content fades, drops or pops in with a small stagger; the underline under my name draws itself
- **Mouse effects** on desktop: parallax on the home page and cards that tilt toward the cursor
- **Soft fade** between pages
- **Accessibility**: respects the *reduce motion* system setting, real buttons for clickable cards, keyboard-usable window controls
- **Responsive** layout with a mobile menu
- **Lightweight**: images converted to WebP and sized to how big they appear on screen

## Built with

HTML, CSS and vanilla JavaScript. Fonts from Google Fonts (Fraunces, Work Sans, Caveat), icons from Devicon. Hosted on Cloudflare Workers.

## Run it locally

```bash
git clone https://github.com/salmach12/portfolio-website.git
cd portfolio-website
npx serve .        # or just open index.html in your browser
```

## Folder structure

```
├── index.html, about.html, code.html, music.html,
│   books.html, photos.html, films.html, contact.html, 404.html
├── css/
│   ├── style.css        main styles
│   └── fixes.css        small fixes for some pages
├── js/
│   ├── main.js          menu, sparkle trail, click-to-reveal cards
│   ├── animations.js    scroll reveal, parallax, tilt, page fade (all pages)
│   └── code-page.js     terminal and window buttons (Code page)
├── images/              site images (WebP) and favicon
├── files/               CV (PDF)
└── docs/                README screenshot
```

## Contact

[choukrallahsalma420@gmail.com](mailto:choukrallahsalma420@gmail.com) · [LinkedIn](https://www.linkedin.com/in/salma-choukrallah-42bb6a438) · [GitHub](https://github.com/salmach12)
