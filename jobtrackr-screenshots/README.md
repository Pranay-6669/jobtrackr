# 🎯 JobTrackr

A MERN app to track job and internship applications in one place. Students often apply to many companies and lose track of where each application stands.

## ✨ Features

- Add, edit and delete applications (delete asks for confirmation)
- Change status: 🔵 Applied, 🟠 Interview, 🟢 Offer, 🔴 Rejected
- Search by company or role, and filter by status
- Count cards for each status
- Input validation, plus loading, empty and error states

## 🛠️ Technologies

MongoDB Atlas, Express.js, React (Vite), Node.js, Mongoose, Jest, Supertest

## 🧩 Architecture

React UI → REST API (Express) → Mongoose → MongoDB Atlas

```
server/  config, models, routes, controllers, middleware, tests
client/  src/components, src/services
```

| Method | Route | Purpose |
|---|---|---|
| GET | /api/applications | List (supports `search` and `status`) |
| GET | /api/applications/:id | Get one |
| POST | /api/applications | Create |
| PUT | /api/applications/:id | Update |
| DELETE | /api/applications/:id | Delete |

## ⚙️ Setup and run

Requires Node.js 22+ and a MongoDB Atlas connection string.

1. Clone this repository.
2. Copy `server/.env.example` to `server/.env` and fill in `MONGO_URI` and `TEST_MONGO_URI`. Use a separate database for tests, because tests delete its data.
3. Start the backend:
   ```
   cd server
   npm install
   npm run dev
   ```
4. In a second terminal, start the frontend:
   ```
   cd client
   npm install
   npm run dev
   ```
5. Open http://localhost:5173

## 🧪 Testing

Run `npm test` inside `server`. There are 9 API and error-handling tests, all passing.

## 📸 Screenshots

### Dashboard with status counts
![Dashboard](screenshots/home.png)

### Application cards
![Cards](screenshots/cards.png)

### Edit an application
![Edit](screenshots/edit.png)

### Filter by status
![Filter](screenshots/filter.png)

### Tests passing
![Tests](screenshots/tests.png)

### Code0: suggested fixes
![Code0 fixes](screenshots/code0-fix.png)

### Code0: suggested tests
![Code0 tests](screenshots/code0-tests.png)

## 🤖 AI development experience

I used Antigravity to build the first version and Claude to review it. The review found three bugs. I then used Code0 (CodeZero) to work through them. Repository indexing did not work for me, so I pasted the relevant code into Code0.

| Task | How Code0 helped | What I verified | Outcome |
|---|---|---|---|
| Debugging | Explained why `?search=(` and a POST with no body returned 500, and why a bad date was reported as an invalid ID | The new tests failed 3 times before the fixes were applied | Causes confirmed |
| Fixing error handling | Suggested escaping search text, defaulting the request body and checking the error path | Ran the tests after applying the changes | All three bugs fixed (I used a shorter error handler) |
| Testing | Wrote 3 Jest + Supertest tests using a mocked model | Ran `npm test` | 9 of 9 tests pass |

## ⚠️ Known limitations

- No login, so all users of a deployment share the same data
- The UI searches and filters in the browser, although the API also supports it
- No pagination
- Frontend has no automated tests
