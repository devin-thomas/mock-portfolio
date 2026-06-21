# Personal Portfolio

## Current App Overview

This mock portfolio is a static HTML, CSS, and JavaScript site that loads profile data from local JSON files, renders an interactive projects gallery, and validates a contact form entirely on the client.

## Run Locally

1. Install dependencies with `npm install`.
2. Start a simple static server from the project root with `npx http-server . -p 4173 -c-1`.
3. Open [http://127.0.0.1:4173](http://127.0.0.1:4173).

Opening `index.html` directly can block the JSON `fetch()` calls in some browsers, so using a local server is the more reliable path.

## Testing

- Run unit tests with `npm run test:unit`.
- Run browser coverage with `npm run test:e2e`.
- Run the full regression suite with `npm test`.

The automated coverage is intentionally lightweight:

- Unit tests cover project fallback sanitization and contact-form validation helpers.
- E2E coverage checks the primary portfolio flow: load the page, switch projects with the keyboard, surface validation errors, and successfully submit a valid message.

## Accessibility Refinements

The portfolio now includes:

- Semantic navigation markup and a skip link for keyboard users.
- Consistent `:focus-visible` styling for navigation links, project cards, arrow controls, and form inputs.
- ARIA labeling for the project picker, spotlight region, arrow controls, and outbound project links.
- `aria-invalid` and polite live regions for inline validation feedback and the character counter.
- Roving focus behavior for project cards so keyboard users can move through the list and keep the selected card in focus.

## Event Flows

### Portfolio bootstrap

1. `js/scripts.js` sets page titles, paints a loading state, registers event listeners, and initializes the character counter.
2. The app fetches `data/aboutMeData.json` and `data/projectsData.json` in parallel.
3. Project data is merged with local custom entries and normalized through `js/portfolio-core.js` so missing fields never render as `undefined`.
4. The first project becomes the default spotlight selection after cards are rendered.

### Project selection flow

1. Users activate project cards with click, `Enter`, or `Space`.
2. Keyboard users can move between cards with `ArrowLeft` and `ArrowRight` on mobile layouts, or `ArrowUp` and `ArrowDown` on desktop layouts.
3. Selecting a card updates the spotlight title, description, background image, and external link state.
4. Arrow buttons scroll the project list in the current layout direction and support press-and-hold continuous scrolling.

### Contact form flow

1. Typing in the message field updates the live character counter immediately.
2. Typing in either form field reruns validation and updates the inline error regions.
3. Submitting invalid data prevents the success alert and moves focus to the first invalid field.
4. Submitting valid data shows the success alert, resets the form, clears errors, and restores the character counter to `300`.

## Validation Rules

- Email is required.
- Message is required.
- Email must match `^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$`.
- Email may only contain letters, numbers, `@`, `.`, `_`, and `-`.
- Message may only contain letters, numbers, spaces, `@`, `.`, `_`, and `-`.
- Message length must be `300` characters or fewer.

## Getting Started

To get started, simply copy the CSS, data, and images folder to your local machine.  Once they're on your local system, you can see the results of your code by opening index.html in your browser. If you do this, remember that any changes you make won't appear on the page until you refresh your browser tab.

If you're using an editor like VSCode, you may want to install an extension for a live server. The [Live Server extension from Ritwick Dey](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer) works well and also has live updates that will show any changes you make to your application without needing to refresh the page.

If you use a live server from within your editor, right-click on `index.html` and choose "Open with Live Server."

