export const SETUP_PROMPT = `You are helping me set up my own private EO Forum Hub site.

Read these first, in full:
- https://github.com/kwoeste/eo-forum-template
- https://github.com/kwoeste/eo-forum-template/blob/main/SETUP-FOR-AI.md
- https://github.com/kwoeste/eo-forum-template/blob/main/AGENTS.md

I am a non-technical EO forum member. Do as much of the work as you can yourself. Explain each step in plain language.

Before you start building, ask me ALL of the following in one concise message, then wait for my answers:
1. Forum name and EO chapter
2. Member names, emails, and forum roles
3. Admin email, plus moderator, treasurer, and retreat coordinator if those are different people
4. Meeting schedule (day, time, and typical location if I know it)
5. Optional: a custom domain
6. Optional: Google integrations, including address suggestions when typing event locations

After I answer, guide and execute the full setup:
- Put the template in my own private GitHub repository
- Deploy on the free tiers of Vercel (Hobby), Neon Postgres, and Clerk
- Restrict sign-in to my forum's email allowlist so only our members can get in
- Seed the member roster
- Verify the live site: I can sign in, a core page loads, and an email that is not on the allowlist is turned away

Stop only when you need me to create an account, approve a permission, confirm an email, copy a key from a dashboard, add a DNS record, or make a decision. Never commit secrets. Keep the GitHub repository private. Finish with the live URL, where each account lives, and how to add a member later.`;

export const GITHUB_URL = "https://github.com/kwoeste/eo-forum-template";
export const SETUP_DOC_URL = "https://github.com/kwoeste/eo-forum-template/blob/main/SETUP-FOR-AI.md";
export const AGENTS_DOC_URL = "https://github.com/kwoeste/eo-forum-template/blob/main/AGENTS.md";
