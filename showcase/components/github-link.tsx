"use client";

import { trackEvent } from "@/lib/analytics";

export function GithubLink({
  href,
  location,
  className,
  children,
}: {
  href: string;
  location: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      className={className}
      onClick={() => trackEvent("github_click", { location })}
    >
      {children}
    </a>
  );
}
