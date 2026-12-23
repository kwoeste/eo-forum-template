import { CopyPrompt } from "@/components/copy-prompt";
import { GithubLink } from "@/components/github-link";
import { HeroPreview } from "@/components/hero-preview";
import { PreviewChrome } from "@/components/preview-chrome";
import { SiteHeader } from "@/components/site-header";
import { TimerPreview } from "@/components/timer-preview";
import { AGENTS_DOC_URL, GITHUB_URL, SETUP_DOC_URL } from "@/lib/prompt";
import { AGENDA, CHAPTER_NAME, FORUM_NAME, MEMBERS, SAMPLE_URL } from "@/lib/sample";

function SectionIntro({
  kicker,
  title,
  children,
}: {
  kicker: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="max-w-2xl">
      <p className="text-sm font-medium text-amber-800">{kicker}</p>
      <h2 className="font-display mt-2 text-3xl text-stone-900 sm:text-4xl">{title}</h2>
      <div className="mt-4 text-base leading-7 text-stone-600">{children}</div>
    </div>
  );
}

export default function HomePage() {
  return (
    <div id="top">
      <SiteHeader />

      <main>
        <section className="site-shell grid items-center gap-12 py-16 lg:grid-cols-[1.05fr_0.95fr] lg:py-24">
          <div>
            <p className="text-sm font-medium text-amber-800">Free and open source · MIT licensed</p>
            <h1 className="font-display mt-4 text-4xl leading-[1.08] text-stone-900 sm:text-5xl lg:text-[3.4rem]">
              A private home for your EO Forum — free, open-source, and set up with AI
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-stone-600">
              EO Forum Hub runs on free tiers of Vercel, Neon, and Clerk. It stays private to your forum&apos;s email
              allowlist, and an AI assistant can deploy your own copy in minutes.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#setup" className="rounded-full bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-800">
                Set it up with AI
              </a>
              <GithubLink
                href={GITHUB_URL}
                location="hero"
                className="rounded-full border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-50"
              >
                View on GitHub
              </GithubLink>
            </div>
            <p className="mt-5 text-sm text-stone-500">
              Previews use fictional sample data for {FORUM_NAME} — {CHAPTER_NAME}.
            </p>
          </div>
          <HeroPreview />
        </section>

        <section id="features" className="border-t border-stone-200/80 bg-[#fbf9f6] py-20">
          <div className="site-shell">
            <SectionIntro kicker="Screenshots and how it works" title="Built for a real forum meeting, not a generic team wiki.">
              Each preview below is a styled recreation of the product, filled with sample members. In the live app,
              only people on your allowlist can open these pages.
            </SectionIntro>

            <div className="mt-16 grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr]">
              <SectionIntro kicker="Meeting timer and table mode" title="Keep the room on time without watching a laptop.">
                The timer follows the meeting agenda, or you can start a quick countdown. A draining ring shows time
                left, and the browser tab title counts down so a moderator can glance at another window. Table mode
                turns an iPad on the conference table into a full-screen black clock. When time runs out, a loud
                repeating alarm keeps going until someone taps Dismiss or Snooze 1 min, and the clock continues into
                negative overtime.
              </SectionIntro>
              <TimerPreview />
            </div>

            <div className="mt-20 grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr]">
              <PreviewChrome url={`${SAMPLE_URL}/agenda`}>
                <div className="bg-[#fafaf9] p-4 sm:p-5">
                  <div className="mb-4 flex items-end justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-wider text-stone-500">Forum meeting</p>
                      <p className="text-lg font-semibold text-stone-900">Thursday agenda</p>
                    </div>
                    <span className="badge badge-amber">3h 59m total</span>
                  </div>
                  <div className="mini-card overflow-hidden">
                    {AGENDA.map((item) => (
                      <div key={item.title} className="flex items-center gap-3 border-b border-stone-100 px-3 py-2.5 last:border-0">
                        <span className="w-16 shrink-0 text-xs tabular-nums text-stone-500">{item.time}</span>
                        <span className="flex-1 text-sm text-stone-800">{item.title}</span>
                        <span className={`badge ${item.block === "EQ" ? "badge-eq" : "badge-iq"}`}>{item.block}</span>
                        <span className="w-10 text-right text-xs text-stone-500">{item.duration}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </PreviewChrome>
              <SectionIntro kicker="Structured meeting agenda" title="A standard four-hour EO forum, ready to edit.">
                The default agenda opens with a short check-in, then a 5-minute EQ Clearing round before the work
                starts. With seven members, 5% Reflections are timed per person, followed by Deep Dive, Round Table,
                Rapid Fire, and Closing. The meeting totals 3 hours 59 minutes, and any section can be changed for
                that day.
              </SectionIntro>
            </div>

            <div className="mt-20 grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr]">
              <SectionIntro kicker="5% Reflections" title="The monthly check-in, filled in before forum.">
                Members record Work, Family, and Personal highs and lows. Optional 1–10 self-ratings cover each area
                plus “How present am I today?” A clean PDF export is ready to share in the room or keep for the
                member&apos;s own record.
              </SectionIntro>
              <PreviewChrome url={`${SAMPLE_URL}/five-percent`}>
                <div className="bg-white p-4 sm:p-5">
                  <p className="text-xs uppercase tracking-wider text-stone-400">5% Reflection</p>
                  <p className="text-lg font-semibold text-amber-800">Alex Rivera</p>
                  <div className="mt-4 overflow-hidden rounded-lg border border-stone-200">
                    <div className="grid grid-cols-[72px_1fr_1fr] bg-stone-50 text-[11px] font-medium text-stone-500">
                      <span className="p-2" />
                      <span className="border-l border-stone-200 p-2">High</span>
                      <span className="border-l border-stone-200 p-2">Low</span>
                    </div>
                    {[
                      ["Work", "Hired a second ops lead", "Cash is tighter than planned"],
                      ["Family", "Sunday dinner with my parents", "Missed two school events"],
                      ["Personal", "Three morning runs", "Sleep slipped below six hours"],
                    ].map(([label, high, low]) => (
                      <div key={label} className="grid grid-cols-[72px_1fr_1fr] border-t border-stone-200 text-xs">
                        <span className="p-2 font-semibold text-stone-700">{label}</span>
                        <span className="border-l border-stone-200 p-2 text-stone-600">{high}</span>
                        <span className="border-l border-stone-200 p-2 text-stone-600">{low}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                    {[
                      ["Work", "7"],
                      ["Family", "6"],
                      ["Personal", "5"],
                      ["Present", "8"],
                    ].map(([label, value]) => (
                      <div key={label} className="rounded-lg border border-stone-200 px-3 py-2">
                        <p className="text-[11px] text-stone-500">{label === "Present" ? "How present am I today?" : label}</p>
                        <p className="text-sm font-semibold text-stone-900">{value} / 10</p>
                      </div>
                    ))}
                  </div>
                  <p className="mt-3 text-xs text-amber-800">Download PDF →</p>
                </div>
              </PreviewChrome>
            </div>

            <div className="mt-20 grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr]">
              <PreviewChrome url={`${SAMPLE_URL}/parking-lot`}>
                <div className="bg-[#fafaf9] p-4 sm:p-5">
                  <div className="mb-3 flex flex-wrap gap-2">
                    <span className="rounded-full bg-stone-900 px-2.5 py-1 text-xs text-white">All</span>
                    <span className="rounded-full border border-stone-200 bg-white px-2.5 py-1 text-xs">EQ</span>
                    <span className="rounded-full border border-stone-200 bg-white px-2.5 py-1 text-xs">IQ</span>
                  </div>
                  <div className="space-y-2">
                    {[
                      ["Should I step back from daily ops?", "EQ", "Jordan Lee", "Round Table"],
                      ["Pricing for the new service line", "IQ", "Casey Brooks", "Deep Dive"],
                      ["A hard conversation with my co-founder", "EQ", "Sam Chen", "Hold"],
                    ].map(([topic, tag, member, action]) => (
                      <div key={topic} className="mini-card flex flex-wrap items-center gap-2 p-3">
                        <p className="min-w-0 flex-1 text-sm text-stone-800">{topic}</p>
                        <span className={`badge ${tag === "EQ" ? "badge-eq" : "badge-iq"}`}>{tag}</span>
                        <span className="text-xs text-stone-500">{member}</span>
                        <span className="text-xs font-medium text-amber-800">{action} →</span>
                      </div>
                    ))}
                  </div>
                </div>
              </PreviewChrome>
              <SectionIntro kicker="Parking Lot, EQ and IQ" title="Catch the topic when it shows up, not only on meeting day.">
                Between meetings, members add Parking Lot items and tag them EQ or IQ. The forum can filter by tag,
                then promote an item straight to Round Table or Deep Dive when it is time to take it up.
              </SectionIntro>
            </div>

            <div className="mt-20 grid items-start gap-10 lg:grid-cols-[0.9fr_1.1fr]">
              <SectionIntro kicker="Goals and wagers" title="Every member’s 1, 6, and 12-month goals, in one place.">
                Goals sit on three horizons so the forum can check progress without digging through old notes. An
                optional accountability wager — host dinner, run the next social, make a donation — keeps the
                commitment visible.
              </SectionIntro>
              <PreviewChrome url={`${SAMPLE_URL}/goals`}>
                <div className="bg-[#fafaf9] p-4 sm:p-5">
                  <div className="mb-3 flex gap-2">
                    {["1 month", "6 months", "12 months"].map((label, index) => (
                      <span
                        key={label}
                        className={`rounded-full px-2.5 py-1 text-xs ${index === 0 ? "bg-stone-900 text-white" : "border border-stone-200 bg-white text-stone-600"}`}
                      >
                        {label}
                      </span>
                    ))}
                  </div>
                  <div className="space-y-2">
                    {[
                      ["Alex Rivera", "Close two wholesale accounts", "Host the next forum social"],
                      ["Morgan Patel", "Finish the leadership hire", "Cook dinner for the forum"],
                      ["Taylor Kim", "Rebuild the monthly cash forecast", "Bring coffee to the next meeting"],
                    ].map(([name, goal, wager]) => (
                      <div key={name} className="mini-card p-3">
                        <p className="text-xs text-stone-500">{name}</p>
                        <p className="mt-1 text-sm font-medium text-stone-900">{goal}</p>
                        <p className="mt-1 text-xs text-stone-600">Wager: {wager}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </PreviewChrome>
            </div>

            <div className="mt-20 grid gap-6 lg:grid-cols-3">
              <article className="rounded-2xl border border-stone-200 bg-white p-5">
                <p className="text-sm font-medium text-amber-800">Deep Dive rotation</p>
                <h3 className="mt-2 text-xl font-semibold text-stone-900">Everyone presents in turn.</h3>
                <p className="mt-3 text-sm leading-6 text-stone-600">
                  The schedule rotates presenters across upcoming meetings so the same person is not always in the
                  chair. Morgan Patel is up next in the sample forum.
                </p>
                <div className="mt-4 space-y-2 text-sm">
                  <p className="rounded-lg bg-stone-50 px-3 py-2">Jan 15 · Morgan Patel</p>
                  <p className="rounded-lg bg-stone-50 px-3 py-2">Feb 19 · Taylor Kim</p>
                  <p className="rounded-lg bg-stone-50 px-3 py-2">Mar 19 · Casey Brooks</p>
                </div>
              </article>
              <article className="rounded-2xl border border-stone-200 bg-white p-5">
                <p className="text-sm font-medium text-amber-800">Retreat planner</p>
                <h3 className="mt-2 text-xl font-semibold text-stone-900">Plan the days in thirds.</h3>
                <p className="mt-3 text-sm leading-6 text-stone-600">
                  The retreat page holds dates, lodging, and a daily agenda. A Retreat Thirds tip keeps the plan
                  balanced across exercises, activities, and unstructured time.
                </p>
                <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="rounded-lg bg-amber-50 px-2 py-3 text-amber-900">Exercises</div>
                  <div className="rounded-lg bg-stone-100 px-2 py-3 text-stone-700">Activities</div>
                  <div className="rounded-lg bg-stone-100 px-2 py-3 text-stone-700">Free time</div>
                </div>
              </article>
              <article className="rounded-2xl border border-stone-200 bg-white p-5">
                <p className="text-sm font-medium text-amber-800">Forum Practice library</p>
                <h3 className="mt-2 text-xl font-semibold text-stone-900">Shared references, one click away.</h3>
                <p className="mt-3 text-sm leading-6 text-stone-600">
                  The library links to Forum Playbook by Colton Mulligan and the free CNVC Feelings and Needs
                  Inventory, plus the forum&apos;s own agendas and worksheets.
                </p>
                <div className="mt-4 space-y-2 text-sm text-stone-700">
                  <p>Forum Playbook one-pagers</p>
                  <p>CNVC Feelings and Needs Inventory</p>
                  <p>5% and Deep Dive worksheets</p>
                </div>
              </article>
            </div>

            <div className="mt-20 grid items-start gap-10 lg:grid-cols-[1.1fr_0.9fr]">
              <PreviewChrome url={`${SAMPLE_URL}/members`}>
                <div className="bg-[#fafaf9] p-4 sm:p-5">
                  <p className="text-sm font-semibold text-stone-900">Members and roles</p>
                  <p className="mt-1 text-xs text-stone-500">Email-code sign-in · allowlist only</p>
                  <div className="mt-4 grid gap-2">
                    {MEMBERS.map((member) => (
                      <div key={member.name} className="mini-card flex items-center gap-3 p-3">
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-stone-900 text-[11px] font-semibold text-white">
                          {member.initials}
                        </span>
                        <div>
                          <p className="text-sm font-medium text-stone-900">{member.name}</p>
                          <p className="text-xs text-stone-500">{member.role}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </PreviewChrome>
              <SectionIntro kicker="Private members and roles" title="Only your forum’s emails can get in.">
                Members sign in with an email code through Clerk. The allowlist is your forum&apos;s addresses — anyone
                else is turned away. Profiles hold lifelines and archetypes, and forum roles such as Moderator,
                Timekeeper, and Treasurer can be edited as they rotate.
              </SectionIntro>
            </div>
          </div>
        </section>

        <section id="setup" className="py-20">
          <div className="site-shell">
            <SectionIntro kicker="Want this for your EO forum?" title="Three steps. Your AI does the setup.">
              Copy the prompt, paste it into Claude, ChatGPT, Cursor, or Grok Bot, and follow what it asks. The
              assistant gathers your forum details first, then builds, deploys, and checks the private site.
            </SectionIntro>

            <ol className="mt-12 grid gap-5 lg:grid-cols-3">
              <li className="rounded-2xl border border-stone-200 bg-white p-5">
                <p className="text-sm font-medium text-amber-800">Step 1</p>
                <h3 className="mt-2 text-xl font-semibold text-stone-900">Copy the prompt</h3>
                <p className="mt-3 text-sm leading-6 text-stone-600">
                  Use the button on the prompt card. You will see Copied! when it is on your clipboard.
                </p>
              </li>
              <li className="rounded-2xl border border-stone-200 bg-white p-5">
                <p className="text-sm font-medium text-amber-800">Step 2</p>
                <h3 className="mt-2 text-xl font-semibold text-stone-900">Paste it into your AI of choice</h3>
                <p className="mt-3 text-sm leading-6 text-stone-600">
                  Claude, ChatGPT, Cursor, or Grok Bot can all follow the same instructions.
                </p>
              </li>
              <li className="rounded-2xl border border-stone-200 bg-white p-5">
                <p className="text-sm font-medium text-amber-800">Step 3</p>
                <h3 className="mt-2 text-xl font-semibold text-stone-900">Follow what it asks</h3>
                <p className="mt-3 text-sm leading-6 text-stone-600">
                  It asks up front for your forum name, member emails, roles, and meeting schedule, then builds,
                  deploys, and verifies the private site. It stops only when it needs you to sign up or approve a step.
                </p>
              </li>
            </ol>

            <div className="mt-8">
              <CopyPrompt />
            </div>
          </div>
        </section>

        <section id="technical" className="border-t border-stone-200/80 bg-[#fbf9f6] py-20">
          <div className="site-shell">
            <SectionIntro kicker="For AI agents and technical overview" title="A private stack, owned by the forum.">
              Each forum runs its own copy. There is no shared multi-tenant server holding every forum&apos;s notes.
            </SectionIntro>

            <div className="mt-10 grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-stone-200 bg-white p-5">
                <h3 className="text-lg font-semibold text-stone-900">Start here</h3>
                <ul className="mt-4 space-y-2 text-sm">
                  <li>
                    <GithubLink className="text-amber-800 hover:underline" href={GITHUB_URL} location="technical">
                      github.com/kwoeste/eo-forum-template
                    </GithubLink>
                  </li>
                  <li>
                    <GithubLink className="text-amber-800 hover:underline" href={SETUP_DOC_URL} location="technical_setup">
                      SETUP-FOR-AI.md
                    </GithubLink>
                  </li>
                  <li>
                    <GithubLink className="text-amber-800 hover:underline" href={AGENTS_DOC_URL} location="technical_agents">
                      AGENTS.md
                    </GithubLink>
                  </li>
                </ul>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white p-5">
                <h3 className="text-lg font-semibold text-stone-900">Stack</h3>
                <ul className="mt-4 space-y-2 text-sm leading-6 text-stone-600">
                  <li>Next.js 16</li>
                  <li>Drizzle ORM on Neon Postgres</li>
                  <li>Clerk allowlist authentication</li>
                  <li>Vercel Hobby free tier</li>
                </ul>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white p-5">
                <h3 className="text-lg font-semibold text-stone-900">Privacy model</h3>
                <p className="mt-4 text-sm leading-6 text-stone-600">
                  Your forum gets its own database and its own sign-in. Member emails live on an allowlist. Forum
                  notes stay inside that private deployment.
                </p>
              </div>
              <div className="rounded-2xl border border-stone-200 bg-white p-5">
                <h3 className="text-lg font-semibold text-stone-900">Typical hosting cost</h3>
                <p className="mt-4 text-sm leading-6 text-stone-600">
                  $0 per month on the free tiers of Vercel, Neon, and Clerk for a single forum. A custom domain is
                  optional and usually costs about $10–20 per year.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-stone-200 py-10">
        <div className="site-shell flex flex-col gap-3 text-sm text-stone-500 sm:flex-row sm:items-center sm:justify-between">
          <p>EO Forum Hub · MIT licensed · sample data is fictional</p>
          <p>Not affiliated with or endorsed by Entrepreneurs&apos; Organization.</p>
        </div>
      </footer>
    </div>
  );
}
