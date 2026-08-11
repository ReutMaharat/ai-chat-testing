# AI Chat Testing - Playwright & TypeScript

A test automation project built with Playwright and TypeScript, demonstrating end-to-end testing, API testing, Page Object Model (POM), and AI-assisted test flows.

## Tech Stack

- Playwright
- TypeScript
- Node.js
- OpenAI API

## Key Features

- Page Object Model (POM)
- End-to-end UI automation
- API testing
- AI-driven search flow
- Retry handling
- Screenshots and video on failure
- Playwright trace on retry

## Project Structure

- `src/pages` - Page Objects
- `src/agents` - AI-driven test logic
- `src/clients` - LLM client logic
- `tests/e2e` - End-to-end tests
- `tests/api` - API tests

## Running the Tests

Install dependencies:

```bash
npm install
```

Install Playwright browsers:

```bash
npx playwright install
```

Create a `.env` file and add the required environment variables.

Run the tests:

```bash
npx playwright test
```

View the Playwright report:

```bash
npx playwright show-report
```