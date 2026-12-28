# BuildToGather

BuildToGather is a collaboration hub for students and learners who are just
beginning their journey in tech.

The goal is to make it easier to learn by doing: share a project idea, meet
other learners with complementary interests, and build something together.
BuildToGather should feel welcoming to beginners, encourage curiosity over
credentials, and help students turn practice into work they are proud to share.

For frontend setup and app details, see [frontend/README.md](frontend/README.md).

## Continuous integration

GitHub Actions runs the backend checks and frontend lint/build on pushes and
pull requests. The backend job uses Python 3.12 and SQLite, so it does not need
production database credentials.

To run the backend checks locally, set `DJANGO_DEBUG=true` and
`DATABASE_URL=sqlite:///./ci.sqlite3` (or use your configured development
database), then run:

```bash
python manage.py check
python -m pytest
```

```bash
cd frontend
npm ci
npm run lint
npm run build
```
