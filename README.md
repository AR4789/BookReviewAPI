# Book Review API (Node.js + Express + SQLite)

## Overview
This is a simple RESTful Book Review API built with Node.js, Express and SQLite (via Sequelize). It includes JWT-based authentication and endpoints to create books and reviews, retrieve books (with pagination and filters), search by title/author, and manage reviews (create, update, delete).

## Features
- JWT authentication (`/signup`, `/login`)
- Add books (authenticated)
- List books with pagination and optional filters (author, genre)
- Book details including average rating and paginated reviews
- Submit one review per user per book (authenticated)
- Update/delete your own review
- Search books by title or author (partial, case-insensitive)

## Tech
- Node.js (Express)
- Sequelize ORM with SQLite
- JWT (jsonwebtoken)
- bcrypt for password hashing

## Setup (local)
1. Install dependencies
```bash
npm install
```

2. Copy `.env.example` -> `.env` and edit values
```bash
cp .env.example .env
```

3. (Optional) Seed sample data
```bash
npm run seed
```

4. Start server
```bash
npm start
```

Server runs on `http://localhost:3000` (or the PORT in your `.env`).

## API Endpoints (summary)

### Auth
- `POST /signup` — register `{ "username","email","password" }`
- `POST /login` — login `{ "email","password" }` -> `{ token }`

### Books
- `POST /books` — create book (auth required). Body: `{ "title","author","genre","description","publishedDate" }`
- `GET /books` — list with pagination `?page=1&limit=10&author=...&genre=...`
- `GET /books/:id` — book details: average rating + reviews (use `?reviewsPage=1&reviewsLimit=5`)
- `POST /books/:id/reviews` — add review (auth required) `{ "rating":1-5, "comment" }`

### Reviews
- `PUT /reviews/:id` — update your review (auth required)
- `DELETE /reviews/:id` — delete your review (auth required)

### Search
- `GET /search?q=keyword` — search by title or author, partial & case-insensitive

## Example curl
- Signup:
```bash
curl -X POST http://localhost:3000/signup -H "Content-Type: application/json" -d '{"username":"joe","email":"joe@example.com","password":"pass123"}'
```

- Login:
```bash
curl -X POST http://localhost:3000/login -H "Content-Type: application/json" -d '{"email":"joe@example.com","password":"pass123"}'
```

- Create a book (replace TOKEN):
```bash
curl -X POST http://localhost:3000/books -H "Content-Type: application/json" -H "Authorization: Bearer TOKEN" -d '{"title":"My Book","author":"A Writer","genre":"Fiction","description":"Nice book"}'
```

- Add a review:
```bash
curl -X POST http://localhost:3000/books/<BOOK_ID>/reviews -H "Content-Type: application/json" -H "Authorization: Bearer TOKEN" -d '{"rating":5,"comment":"Loved it!"}'
```

## Database schema (brief)
- **User**: id (UUID PK), username, email (unique), passwordHash
- **Book**: id (UUID PK), title, author, genre, description, publishedDate
- **Review**: id (UUID PK), rating (int), comment, userId (FK -> User), bookId (FK -> Book)

## Design decisions & assumptions
- SQLite chosen for ease of local setup (no external DB server required)
- Sequelize used to keep code simple and portable to other RDBMS
- One review per user per book enforced at API level
- Passwords are hashed with bcrypt before storage
- JWT stores user id and email; token expiry configured in code

## Notes
- This project is intentionally compact and readable for a coding assignment. You can easily switch to Postgres/MySQL by changing Sequelize config.
