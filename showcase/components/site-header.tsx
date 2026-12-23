import { GithubLink } from "@/components/github-link";
import { GITHUB_URL } from "@/lib/prompt";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/80 bg-[#f7f4ef]/90 backdrop-blur">
      <div className="site-shell flex h-16 items-center justify-between gap-4">
        <a href="#top" className="font-display text-lg text-stone-900">
          EO Forum Hub
        </a>
        <nav className="hidden items-center gap-6 text-sm text-stone-600 md:flex">
          <a href="#features" className="hover:text-stone-900">
            Features
          </a>
          <a href="#setup" className="hover:text-stone-900">
            Setup
          </a>
          <a href="#technical" className="hover:text-stone-900">
            For AI agents
          </a>
        </nav>
        <div className="flex items-center gap-2">
          <GithubLink
            href={GITHUB_URL}
            location="header"
            className="hidden rounded-full border border-stone-300 px-3.5 py-1.5 text-sm text-stone-800 hover:bg-white sm:inline-flex"
          >
            GitHub
          </GithubLink>
          <a href="#setup" className="rounded-full bg-stone-900 px-3.5 py-1.5 text-sm font-medium text-white hover:bg-stone-800">
            Set it up
          </a>
        </div>
      </div>
    </header>
  );
}
