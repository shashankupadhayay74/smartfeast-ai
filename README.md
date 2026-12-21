# SmartFeast AI

![React](https://img.shields.io/badge/React-19-087EA4)
![Vite](https://img.shields.io/badge/Vite-8-646CFF)
![Node.js](https://img.shields.io/badge/Node.js-24-417E38)
![SQLite](https://img.shields.io/badge/SQLite-003B57)
![Python](https://img.shields.io/badge/Python-3-3776AB)

## Overview

SmartFeast AI is an event catering website built using AI-assisted software development. Visitors can explore event concepts, browse photography and request a quote. Staff can review enquiries in a local SQLite inbox.

## Project Screenshots

Select any screenshot to view it at full resolution.

### Homepage

<a href="screenshots/homepage.png">
  <img src="screenshots/homepage.png" width="100%" alt="SmartFeast AI homepage with a plated dinner and links to book an event or explore event concepts">
</a>

<table>
  <thead>
    <tr>
      <th width="50%">Menu</th>
      <th width="50%">Book an Event</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td width="50%" valign="top">
        <a href="screenshots/menu.png">
          <img src="screenshots/menu.png" width="100%" alt="Menu of six event concepts, including company parties, street food and fine dining">
        </a>
      </td>
      <td width="50%" valign="top">
        <a href="screenshots/book-an-event.png">
          <img src="screenshots/book-an-event.png" width="100%" alt="Event quote form with blank contact fields beside a photo of a banquet table">
        </a>
      </td>
    </tr>
  </tbody>
</table>

## Objectives and features

- **Help visitors choose an event format.** Six responsive pages cover the home page, concepts, company background, gallery, contact and event requests.
- **Make past work easy to explore.** Visitors can filter gallery photos and open them in a dialog.
- **Collect useful details for a quote.** The event form captures company, concept, guest count, preferred date and time, and an optional budget in DKK. The server checks that the requested time is in the future in Copenhagen.
- **Track each request.** Both forms return a reference after the server saves the enquiry. Staff can look up submissions from a private terminal.

## Technologies Used

| Technology | Role |
| --- | --- |
| React and React DOM 19.3.0 | Render the pages, gallery and forms |
| CSS | Adapt layouts to desktop and mobile screens |
| Vite 8.3.0 | Run the development server and build the site |
| Node.js 24 | Serve the compiled site and validate enquiries |
| SQLite | Store requests and their reference numbers |
| Python 3 | List the registered agent placeholders |

The [web package list](frontend/package.json) defines the npm dependencies. The [Python requirements file](requirements.txt) records that the agent registry uses only the standard library.

## Project Workflow

1. A visitor explores the event concepts and gallery.
2. They submit a quote request or a general enquiry.
3. The server checks the form and asks the visitor to correct invalid details.
4. For a valid request, the server saves the details in SQLite and returns a reference number.
5. Staff review the enquiry in the local inbox and follow up manually.

## Architecture

React renders the site from local JSON, CSS and images. Vite connects the development server to the same Node.js handler used by the compiled site. The handler validates JSON, checks request size and rate, and writes to SQLite using parameterized statements.

```mermaid
flowchart LR
    Browser[Browser] --> Web[Vite dev server or Node.js server]
    Web --> UI[React pages and local assets]
    Web -->|POST /api/enquiries| API[Node.js validation]
    API --> DB[(SQLite)]
    DB --> Inbox[Staff inbox CLI]
    Python[Python startup script] --> Registry[Agent registry]
```

## Project structure

```text
.
|-- frontend/
|   |-- main.jsx, style.css, index.html    React UI
|   |-- content.json, public/              Copy, brand artwork and photos
|   |-- api.mjs, server.mjs, inbox.mjs     Enquiries, HTTP server and inbox
|   |-- vite.config.mjs, check.mjs         Dev middleware and browser tests
|   |-- package.json, package-lock.json    npm dependencies
|-- agents/                                Python agent definitions
|-- integrations/                          External client placeholder
|-- main.py, config.py, requirements.txt   Python startup and settings
`-- .env.example                           Optional shell settings
```

## Local setup

Use Node.js 24 and npm. From the repository root in PowerShell, install the locked dependencies and start the frontend and backend together.

```powershell
cd frontend
npm ci
npm run dev
```

Open [the development site](http://127.0.0.1:5173) or use the address printed by Vite. To run the compiled site with its Node.js backend, run these commands from frontend.

```powershell
npm run build
npm start
```

Open [the compiled site](http://127.0.0.1:4173). The forms require the API. Run `npm run inbox` in a private terminal to display stored contact details and messages.

### Environment

No API keys are required. Use the shell to set optional variables before starting a process. The example file documents the settings. The standalone Node scripts do not load it automatically.

| Variable | Default | Purpose |
| --- | --- | --- |
| MF_DB | data/inbox/requests.sqlite under the project root | SQLite file shared by the server and inbox. Use an absolute path for a custom file. |
| PORT | 4173 | Compiled server port |
| TEST_URL | http://127.0.0.1:5173 | Browser test target |
| EDGE_PATH | Microsoft Edge under Program Files (x86) on Windows | Browser executable |

Keep the database private. It contains personal data. Local inputs, generated output and credentials are excluded from Git.

### Optional Python startup

Run `python main.py` from the repository root with Python 3. It lists the Requirement Analyzer, Design Agent and Development Agent using only the standard library.

## Testing

From frontend, run `node check.mjs` with the development server running and Microsoft Edge installed. It exercises six routes at four widths and checks navigation, overflow, gallery interactions and required fields.

For synthetic form submissions, use two fresh PowerShell terminals in frontend. Start an isolated server in the first.

```powershell
npm run build
$env:PORT = "4186"
$env:MF_DB = ":memory:"
npm start
```

Run the checks in the second.

```powershell
$env:TEST_URL = "http://127.0.0.1:4186"
node check.mjs
```

Stop the test server with Ctrl+C to discard the in-memory records.

## Development status

The website and enquiry inbox run locally. A request does not reserve a date or send email. The Python agents and integration client are placeholders and run independently of the website. Photography, company details and data retention still need owner review before public launch.

## Future Improvements

- Send an email receipt with the enquiry reference.
- Add a staff dashboard to search enquiries and track follow-ups.
- Expand the automated tests to cover invalid dates and request limits.
