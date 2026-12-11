# C-SHIELD

Cybersecurity Research Platform for Buffer Overflow Detection

## Overview

C-SHIELD is a complete academic cybersecurity research website for presenting undergraduate thesis research on machine-learning-assisted buffer overflow vulnerability detection in C/C++ programs.

**Website:** Machine Learning-Assisted Detection of Buffer Overflow Vulnerabilities in C Programs

**Research Paper:** How Far Do Lightweight Code Features Go? Group-Aware Cross-Dataset Evaluation and Bounds-Aware Features for Buffer Overflow Detection in C/C++

## Technology Stack

- HTML5, CSS3, Vanilla JavaScript (ES6+)
- Chart.js for data visualization
- Lucide-style inline SVG icons
- Google Fonts (Inter, Space Grotesk, JetBrains Mono)
- Static site — no build step, no backend

## Project Structure

```
C-SHIELD/
├── index.html
├── assets/
│   ├── css/ (style.css, components.css, responsive.css)
│   ├── js/ (main.js, navigation.js, charts.js, research-data.js, code-analyzer.js, utilities.js)
│   ├── images/ (logo.svg, research-hero.svg, methodology.svg, dataset-illustration.svg)
│   └── icons/
├── pages/ (14 research pages)
├── research/ (research paper PDF and markdown files)
├── .nojekyll
├── README.md
└── LICENSE
```

## How to Run Locally

1. Clone or download this repository.
2. Place the research paper PDF at `research/Research_Paper_Buffer_Overflow_Detection_v5.pdf`.
3. Open `index.html` in any modern web browser.
4. No build step, no server, no dependencies required.

## How to Deploy to GitHub Pages

1. Create a new repository on GitHub.
2. Upload all files from this project to the repository (including the `backend` and `frontend` folders if needed, but the site works from root).
3. Go to repository Settings → Pages.
4. Under "Build and deployment", select:
   - Source: Deploy from a branch
   - Branch: `main` (or `master`)
   - Folder: `/ (root)`
5. Click Save.
6. Your site will be available at `https://YOUR_USERNAME.github.io/REPOSITORY_NAME/`.

## How to Replace the Research PDF

1. Place your PDF at `research/Research_Paper_Buffer_Overflow_Detection_v5.pdf`.
2. Update the path in `assets/js/research-data.js` if you rename the file.
3. Commit and push to trigger a GitHub Pages redeployment.

## How to Configure the GitHub Repository URL

1. Open `assets/js/research-data.js`.
2. Find the `site.repoUrl` property.
3. Replace `https://github.com/YOUR_USERNAME/C-SHIELD` with your actual repository URL.
4. Commit and push.

## Important Notes

- All asset paths use relative URLs (e.g., `./assets/css/style.css`) to work both locally and on GitHub Pages project URLs.
- The code analysis tool is a preliminary rule-based screening tool — NOT a trained ML model. No source code is uploaded externally.
- All research data is verified from the final research paper PDF. No results are invented or estimated.
- CodeBERT is clearly separated from the four classical ML models.
- Original experiments and unified re-evaluation results are kept separate.

## License

MIT License