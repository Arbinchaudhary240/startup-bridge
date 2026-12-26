# BuildToGather frontend

BuildToGather is a student collaboration hub for people beginning their
journey in tech. It helps learners find project ideas, meet potential
teammates, and turn new skills into work they can share. The interface is
built with React and Vite and uses the Django API in the repository root.

For backend setup, database configuration, and deployment settings, see the
[backend README](../README.md).

## Getting started

### Requirements

- Node.js and npm
- The BuildToGather API running locally, unless you are connecting to another
  API environment

Install dependencies and start the Vite development server:

```bash
npm install
npm run dev
```

By default, the frontend expects the API at `http://localhost:8000/api`. Start
the Django backend before signing in or loading API-backed pages.

To use a different API origin, create a `.env.local` file in this directory:

```dotenv
VITE_API_BASE_URL=http://localhost:8000/api
```

Set this to the full API base URL, including `/api`. When serving the frontend
over HTTPS, the API must also use HTTPS.

## App pages

| Path | Description |
| --- | --- |
| `/` | Student-focused landing page and getting-started guide |
| `/login` | Sign in |
| `/register` | Create an account |
| `/startups` | Explore student project ideas |
| `/startups/:startupId` | View an idea and reach out to its owner |
| `/dashboard` | Keep track of your ideas, invitations, and conversations |
| `/profile` | Share your bio, skills, experience level, and work links |
| `/startups/new` | Share an idea and invite others to build with you |
| `/startups/:startupId/edit` | Update one of your ideas |

Unknown paths show a not-found page. Startup discovery, details, and workspace
pages require sign-in.

## Collaboration flow

1. A student shares a challenge they care about and a direction they want to
   explore.
2. Other learners discover the idea and reach out with their interests and a
   short message.
3. The idea owner can review and respond to collaboration invitations.
4. Connected learners can continue the conversation and decide on a first
   project milestone together.

## Dashboard and discovery behavior

- Discovery uses server-side text search and stage filters, with six ideas
  per page.
- Dashboard ideas, sent requests, received requests, and accepted conversations
  are shown in fixed-size, scrollable cards. Lists show newest items first.
- Dashboard idea and request lists use server pagination and request up to 100
  items per page.
- Idea titles are limited to 12 words. Challenge and direction descriptions
  allow up to 100 words each. Connection messages allow up to 300 words.
- Selecting an idea card opens its full project detail page.
- An accepted conversation optionally offers a Google Meet shortcut and a
  suggested invitation message. Participants share the Meet link in chat.

BuildToGather makes it easier to find a starting point and meet other learners.
Teams can choose the tools and workflow that fit their project.

## Authentication and API

The frontend communicates with the Django API using JSON and JWT bearer
tokens. Access and refresh tokens are stored in `sessionStorage`, scoped to the
current browser tab. Expired access tokens are refreshed automatically while
the refresh token is valid; signing out clears the tokens from that tab.

The API uses Django REST Framework page-number responses:
`count`, `next`, `previous`, and `results`. Its default page size is 20, with a
maximum of 100.

## Development scripts

```bash
npm run dev      # Start the local development server
npm run lint     # Run ESLint
npm run build    # Create a production build in dist/
npm run preview  # Preview the production build locally
```
