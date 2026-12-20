# Setup for AI assistants

Use this file when a forum member pastes the EO Forum Hub setup prompt into Claude, ChatGPT, Cursor, Grok Bot, or another coding agent.

The member is usually non-technical. Do the work yourself. Explain each step in plain language. Stop only when you need them to create an account, approve a permission, confirm an email, copy a key from a dashboard, add a DNS record, or make a decision.

## Ask everything up front

Before you clone, install, or deploy, send **one concise message** that asks for all of the following, then wait:

1. Forum name and EO chapter
2. Member names, emails, and forum roles
3. Admin email, plus moderator, treasurer, and retreat coordinator if those are different people
4. Meeting schedule: day, time, and typical location if they know it
5. Optional custom domain, or “none yet”
6. Optional Google integrations, including address suggestions when typing event locations

Do not drip these questions one at a time. After they answer, continue.

## Ground rules

- Read `README.md`, `AGENTS.md`, `.env.example`, `src/site.config.ts`, `src/db/schema.ts`, and `src/middleware.ts` before changing anything.
- Never commit secrets. Keys, `DATABASE_URL`, `SEED_SECRET`, and `.env.local` stay out of tracked files, commit messages, and logs.
- Keep the member’s GitHub repository **private**.
- Use free tiers unless the member asks for a paid plan: Vercel Hobby, Neon, and Clerk.
- Google Places and Resend are optional. Skip them unless the member asks.

## Setup sequence

1. Confirm Node.js 20+ and git. Run `npm install` and `npm run build` with placeholder environment values.
2. Create or confirm the member’s private GitHub repository from this template.
3. Create a Neon project, set `DATABASE_URL`, and run `npm run db:push`.
4. Create a Clerk application with email sign-in. Restrict sign-ups. Put the publishable and secret keys in local env and later in Vercel.
5. Set forum config from the answers you already collected: `NEXT_PUBLIC_FORUM_NAME`, `NEXT_PUBLIC_CHAPTER_NAME`, officer emails and names, and `ALLOWED_MEMBER_EMAILS`.
6. Seed the roster. Do not invent members, rules, fine amounts, or constitution text. Leave unknown items as TBD.
7. Deploy to Vercel, add the environment variables, create and connect a Blob store, and redeploy.
8. If they want a custom domain, walk them through Vercel domains and DNS. If they use a Clerk production instance, finish Clerk’s domain records and swap in production keys.
9. Seed the admin member if needed, then verify the live site: allowlisted sign-in works, a core page loads, and an email that is not on the allowlist is turned away.
10. Walk them through inviting members in Clerk. Each email must also be in `ALLOWED_MEMBER_EMAILS`; redeploy after changes.
11. Finish with the live URL, where each account lives, key names only, and how to add a member later.

`AGENTS.md` has the same setup in a more stepwise form. Prefer the up-front questions in this file when the member arrived from the public showcase prompt.
