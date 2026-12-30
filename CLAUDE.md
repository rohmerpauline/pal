# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Tech stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, PostgreSQL with Prisma ORM 8, TanStack Query with axios.

Do not install, remove or upgrade dependencies without asking first.

## Commands

The package manager is Yarn (`yarn.lock`; CI uses `--frozen-lockfile` on Node 22).

```bash
yarn format:check                                 # Prettier; checked in CI
yarn typecheck                                    # generates the Next.js route types, then runs tsc

yarn test                                         # all unit tests
yarn test src/lib/books.test.ts                   # one file
yarn test src/lib/books.test.ts -t "cursor"       # by test name

yarn test:e2e                                     # Playwright; starts or reuses `yarn dev` on port 3000
yarn playwright test e2e/home.spec.ts

yarn contract:emit                                # regenerate the Prisma contract after editing it
yarn prisma db update                             # apply the contract to the live DB (no migrations directory yet)
yarn db:seed                                      # fill the DB from Open Library
```

CI runs formatting, lint, the type check, unit tests and E2E.

`DATABASE_URL` must be in `.env.local`: both `src/prisma/db.ts` and `prisma.config.ts` load that file explicitly, even though `.env.example` and `prisma-8.md` say `.env`.

## Architecture

PAL ("Pile À Lire") is a French-language book catalogue where users build a reading pile. It uses the Next.js App Router, with `app/` and `components/` at the root and server/data code in `src/`. The `@/*` alias maps to the repo root, so imports look like `@/src/lib/books`.

### Database: Prisma 8 release candidate, not classic Prisma Client

- There is no `schema.prisma` or `PrismaClient`. Models live in `src/prisma/contract.prisma`; `contract.json` and `contract.d.ts` are generated from it, committed, and must not be edited by hand.
- Queries go through `db` from `src/prisma/db.ts` with a chained API: `db.orm.public.Book.select(...).include(...).where(...).orderBy(...).all()`. See `src/lib/books.ts` for working examples and `prisma-8.md` for the workflow.
- `Book` relates to `Author` and `Genre` through explicit join models, so included data is nested (`book.authors[].author.name`).
- Genre slugs/names and the stored language codes (`fr`, `en`) are defined in `src/lib/openlibrary/genres.ts`.
- `scripts/seed.ts` is safe to re-run but slow (rate-limited requests to Open Library).

### Catalogue data flow

- All DB access is in `src/lib/`. Component prop types are derived from query return types (`BookListItem`, `GenreWithCount`), so changing a `select` changes the UI types.
- `cacheComponents` is enabled in `next.config.ts`. Server components that query the DB call `await connection()` first and are rendered inside `<Suspense>` (see `app/page.tsx` and `components/CatalogueFilters.tsx`).
- The first page of books is loaded on the server and passed as `initialPage` to the client component `BookListWithLoadMore`. It seeds `useInfiniteQuery`, and later pages come from `GET /api/books`. Both paths use `getBooks`.
- Pagination uses an opaque base64url cursor encoding `{ title, id }`, which must match the `orderBy` in `queryBooks`. `getBooks` throws `InvalidBooksParametersError` for bad input, and the route turns it into a 400.
- A `firstPublishYear` of `0` means unknown: `getPublicationYearBounds` excludes it, and `BookRow` displays it as `-`.

### Not wired up yet

The filter inputs and the header search (`q`) do not affect the book query. `LanguageFilter` is not rendered anywhere. "Ajouter à ma pile", "Se connecter" and `/ma-pile` are placeholders.

## Coding conventions

- Use functional components only, and keep them small and focused on one responsibility.
- Prefer server components. Add `'use client'` only when a component needs interactivity, state, effects or browser APIs, and keep it as low in the tree as possible.
- UI text is in French, including accessible labels.
- Theme colours and fonts are Tailwind 4 tokens defined in `app/globals.css` (`text-muted`, `border-border`, `font-display`); there is no Tailwind config file.

## Testing

- **Unit and component tests:** Vitest with jsdom, React Testing Library, `user-event` for interactions and `jest-dom` matchers. Test files sit next to the source (`BookRow.tsx`, `BookRow.test.tsx`).
- **E2E tests:** Playwright (Chromium), in `e2e/`.
- Structure every test with the Arrange, Act, Assert pattern: set up the data and mocks, perform one action, then check the result, with a blank line between the phases.
- Query elements by role and accessible name, using the French labels.
- Unit tests never touch a database: `src/lib` tests mock `@/src/prisma/db`, while component and route tests mock `@/src/lib/*`.

## Commit convention

Follow [Conventional Commits](https://www.conventionalcommits.org): `<type>: <description>`, for example `feat: add catalogue filter controls`.

- Types: `feat`, `fix`, `refactor`, `style`, `test`, `docs`, `perf`, `build`, `ci`, `chore`. `style` means code formatting only, not UI styling.
- Write the description in English, in the imperative, starting in lowercase and with no final period.
- Keep each commit to one logical change. Tests for a feature or fix go in the same commit as the code.
- Mark breaking changes with `!` (`feat!: ...`) and explain them in the commit body.
