# Unit Converter

A clean, responsive web app that converts length, weight, temperature and volume as you type. Built with plain HTML, CSS and JavaScript, with no backend and no build step.

**Live demo:** <https://kennethberdensen.github.io/unit-converter/> (works once [GitHub Pages is enabled](#enable-github-pages-live-demo))

## Key features

- **Four categories:** length, weight, temperature and volume
- **Real-time results**, with a one-line summary such as `100 m = 328.0839895 ft`
- **Swap units** and **clear input** buttons
- **Input validation** with clear messages:
  - non-numeric text
  - negative length, weight or volume
  - temperatures below absolute zero
  - numbers that are too large (over 1e100) or too small (under 1e-100)
- Accepts decimals, scientific notation (`3e8`) and thousands separators (`1,234.5`)
- Responsive layout for phones and desktops

## Technologies

- HTML5
- CSS3
- Vanilla JavaScript
- [Bootstrap 5](https://getbootstrap.com/) (CSS only, loaded from a CDN)

## Screenshots

| Conversion | Validation |
| --- | --- |
| ![Converting 100 metres to feet](docs/screenshots/desktop-length.png) | ![Error for a temperature below absolute zero](docs/screenshots/desktop-validation.png) |

Mobile:

<img src="docs/screenshots/mobile-volume.png" alt="Volume conversion on a phone screen" width="320">

## Installation

You only need a web browser. Git is needed to clone the repository.

```bash
git clone https://github.com/kennethberdensen/unit-converter.git
```

```bash
cd unit-converter
```

There are no dependencies to install. An internet connection is needed to load Bootstrap from the CDN.

## Usage

1. Choose a category: Length, Weight, Temperature or Volume.
2. Type a value in **From**.
3. Pick the units. The result updates immediately.
4. Press the arrows button to swap the units, or **Clear** to start again.

Results are rounded to 10 significant digits. Very large and very small results are shown in scientific notation.

### Unit definitions

| Unit | Definition |
| --- | --- |
| US gallon (liquid) | 3.785411784 L |
| Imperial gallon | 4.54609 L |
| US cup (customary) | 236.5882365 mL |
| Metric cup | 250 mL |
| US fluid ounce / pint / quart | 1/128, 1/8 and 1/4 of a US gallon |
| US short ton | 2,000 lb |

## Run locally

Open `index.html` in your browser, or start a small local server:

```bash
python3 -m http.server 8094
```

Then visit <http://localhost:8094>.

## Tests

Open `tests/tests.html` in a browser (or visit <http://localhost:8094/tests/tests.html>). It checks conversions against known reference values, round-trips every unit pair, and tests input validation and number formatting.

## Project structure

```
unit-converter/
├── index.html          # Page layout
├── css/styles.css      # Theme on top of Bootstrap
├── js/converter.js     # Conversion, validation and formatting (no DOM code)
├── js/app.js           # User interface
├── tests/              # Browser-based tests
└── docs/screenshots/   # Images used in this README
```

## Publish to GitHub

1. Sign in at [github.com](https://github.com) and click **+** then **New repository**.
2. Name it `unit-converter`, choose **Public**, and leave "Add a README", ".gitignore" and "license" unchecked.
3. Click **Create repository**.
4. In a terminal, inside the project folder, connect and push:

```bash
git remote add origin https://github.com/kennethberdensen/unit-converter.git
```

```bash
git push -u origin main
```

If Git asks for a password, use a [personal access token](https://github.com/settings/tokens), not your account password.

### Enable GitHub Pages (live demo)

1. In the repository on github.com, open **Settings**, then **Pages**.
2. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
3. Select branch **main** and folder **/ (root)**, then click **Save**.
4. Wait a minute or two, then open <https://kennethberdensen.github.io/unit-converter/>.
