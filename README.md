# Research Project Page Kit

Create, customize, and publish academic research project pages — without building a website from scratch.

## Quick start

1. Open `docs/index.html` in a browser (no installation required).
2. Pick an academic template.
3. Add your paper information, figures, results, and citation; customize the design in the editor.
4. Export the finished page as HTML and upload it to your preferred static host. Save your editable draft as JSON.

For PDF/arXiv/DOI import, optional AI organization, and integrated GitHub publishing, run the full application locally as described below.

## Features

- **12 academic templates** with distinct page layouts and typography.
- **Visual editor** with live preview, 17 section types, figure upload, section reordering, and undo/redo.
- **Design customization** for typefaces, colors, page width, spacing, navigation, and more.
- **Paper import** from PDF, arXiv, or DOI in the full application, with source-aware extraction and optional AI organization.
- **Portable projects** with JSON save/import, HTML export, and citation sections.
- **Publishing** to GitHub Pages from the full application, with optional GitHub authorization.
- **Community layout contributions** through declarative layout definitions.

Template previews use fictional example content as visual guidance. Sample content is not included in exported research pages.

## Browser-only editor

Open `docs/index.html` in a browser. No installation is required for the standalone template gallery, visual editor, design controls, project JSON and HTML export. The standalone experience does not require an account.

To host this demo with GitHub Pages, upload the repository contents, then open **Settings → Pages**, choose **Deploy from a branch**, select your default branch and `/docs`, and save. GitHub Pages hosts static files only; the server-backed paper import and integrated publishing features need a separate Node.js deployment.

## Project structure

```text
src/                  React application, templates, styles and assets
docs/index.html        Standalone browser studio / GitHub Pages entry
server.mjs             Node.js API and production server
index.html             Vite application entry
generate-*.py          Standalone preview generators
*-test.mjs             Automated core tests
```

## Run locally

Use Node.js 24+ and Python 3 (Python is only needed to regenerate the standalone preview).

```powershell
npm install
npm run server
```

In a separate terminal in the same project directory:

```powershell
npm run dev
```

Open the Vite URL printed in the terminal. The default backend runs on 127.0.0.1:8787, and Vite proxies /api to it. For a single production process: run npm run build, then npm start. It serves dist and the API. No remote publication is performed by running the server.

## Paper-to-page workflow

1. Choose a template, then select Import a paper. Upload a PDF (20 MB, first 60 pages) or enter an arXiv identifier/link or DOI.
2. Local PDF.js extracts selectable text and detects section headings. arXiv imports metadata and attempts full-text PDF import. DOI imports Crossref metadata; upload the corresponding PDF for full text.
3. Review title, authors, affiliation, venue, source-matched excerpts, and citation. Candidate figure crops are approximate regions above detected captions, limited to six; only include crops you confirm. Scanned PDFs require OCR and two-column reading order can be imperfect.
4. Select sections and a template; create a draft in the full editor. The page contains no fictional results or figures from the template.
5. Review and refine content, links, citations, and uploaded assets. Export HTML or publish to GitHub Pages.

The default pipeline is deterministic and extractive. It does not infer unsupported numbers or claim to identify every relevant result automatically. The standalone homepage includes a working pasted-text extraction preview; PDF reading, arXiv/DOI requests, optional AI organization and integrated publishing require the full app and server.

## Optional AI organization

Set server-side environment variables before starting the server:

```powershell
$env:OPENAI_API_KEY = "<your API key>"
$env:OPENAI_MODEL = "<a model that supports Responses API structured outputs>"
npm run server
```

After extraction, click Organize sections with AI and explicitly confirm sending manuscript text (up to 100,000 characters) to the configured external provider. Responses use a constrained schema. The server discards proposed sections without an exact normalized quotation on the supplied source page. A matching quotation does not prove the generated summary is accurate: always review. The key never enters the browser, and the base pipeline works without it. API usage may incur charges. Do not expose this optional endpoint publicly without application authentication, abuse controls and a budget.

## GitHub sign-in and deployment

The server supports GitHub OAuth device authorization. Create an OAuth app, enable device flow, and configure its Client ID locally:

```powershell
$env:GITHUB_CLIENT_ID = "<OAuth app client ID>"
npm run server
```

The user must authorize the app on github.com. The alternative is a short-lived classic personal access token with permissions for the intended public repositories and Pages settings. Token scope/organization policies may restrict API calls. The browser token is held in the publishing dialog's memory, never in project JSON or localStorage. The backend exposes device login endpoints only and does not store completed access tokens.

Click Publish to GitHub in the editor. The app creates a NEW public repository, commits index.html, and requests Pages publishing from the default branch. It reports actual GitHub Pages status; a queued or building state is not a confirmed live site. If a later step fails, retry in the same dialog using the repository created during that attempt. It will not overwrite an unrelated existing repository. Confirm rights to publish figures, text and other assets first. No OAuth app, account, repository or deployment is preconfigured or created by this package.

Official implementation references:
- https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps
- https://docs.github.com/en/rest/pages/pages
- https://developers.openai.com/api/docs/guides/structured-outputs

## Community layouts

Create or import declarative layout JSON including author name, profile and license. Save locally or contribute through a reviewed pull request to src/community-layouts.json. No arbitrary uploaded scripts are executed; the registry is empty until real submitted layouts are reviewed.

## Verification and limitations

Paper section extraction, arXiv/DOI identifier handling, evidence mapping and mocked GitHub REST deployment were tested with Node. Server and standalone preview scripts were syntax checked. Package dependency installation could not be completed in the offline environment; React compilation, PDF rendering, real external API calls, GitHub authorization and live deployment remain unverified. Test those flows with a public example manuscript and test GitHub account before releasing the service.

The default backend is local-only. Before a public hosted release, add per-user authentication, request/rate limits, secret management, monitoring and deployment infrastructure; the optional AI endpoint uses a server key and is not safe to expose anonymously to the internet. Existing example content is fictional/synthetic. No existing proprietary page interface or user paper is reproduced.

## License

The repository is licensed under Apache-2.0. Bundled fonts retain their own license notices.

## Contributing

Issues and pull requests with focused fixes, accessibility improvements, and new original layouts are welcome. Include a description and screenshots for visual changes. Font assets retain their bundled license notices.
