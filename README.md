# AKSION AI Studio

A full-stack web app that creates images, animated clips and speech from text, and turns meeting notes or
requirements into structured business documents.

**Stack:** Next.js 15, React 19, TypeScript, PostgreSQL, Drizzle ORM, Clerk, Zod, Tailwind CSS, Vitest

## Features

- **Business Assistant:** meeting notes to action items, requirements to test cases, rough points to a client email
- **AI images** with size, quality and style options
- **Animated clips:** the server makes a still image; the browser adds camera movement and records the clip
- **AI voice** with six voices
- **AI chat, prompt library and history**

## How a request works

1. Clerk identifies the user and Zod checks the input.
2. One conditional SQL `UPDATE` takes the credits, so simultaneous requests cannot overspend.
3. The server calls the AI provider. If it fails, the credits are returned and both steps are recorded.
4. The file and its history entry are saved in one transaction. Only the owner can open the file.

For the Business Assistant, the model must answer in a fixed JSON shape. The server checks it with Zod, retries once,
and returns the credit if the answer is still wrong.

## Run it

```bash
npm install
cp .env.example .env.local   # then fill in the keys
npm run db:push              # creates the tables
npm run dev
```

`db:push` reads `DATABASE_URL` from the environment or a `.env` file.
In Clerk, add a webhook to `/api/webhooks/clerk` for `user.created`, `user.updated` and `user.deleted`.

## Check it

```bash
npm run typecheck && npm test && npm run build
```

The credit tests run on a real PostgreSQL engine (PGlite), so no database setup is needed.

## Known limits

- Clips are animated still images, not text-to-video.
- Files are stored in PostgreSQL to keep setup simple. A larger version should use object storage.
- Credits are free. There is no payment system.
