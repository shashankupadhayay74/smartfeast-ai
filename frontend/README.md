# SmartFeast AI

Use Node 24. From this directory run `npm ci` on a new machine. Run `npm run dev` for local editing. Run `npm run build` then `npm start` to serve the compiled site and the enquiry API on http://127.0.0.1:4173.

## Enquiries

Run `npm run inbox` in a private terminal to review enquiries. The database is in ../data/inbox/requests.sqlite. Keep that folder private, persistent and backed up. No email service is configured. A quote request does not reserve a date. Times are Copenhagen local time.

For deployment, run the Node server behind HTTPS with the original Host header and a persistent writable database. A static upload of dist alone cannot process forms. Review the stock photography, unofficial client artwork, company details and data retention with the owner before public launch.

## Verification

Run `node check.mjs` with the dev server on port 5173 for Edge layout and navigation checks. For end-to-end testing start a separate built server with PORT set to 4186 and MF_DB set to :memory: and run the check with TEST_URL set to http://127.0.0.1:4186. This test server receives synthetic form submissions.
