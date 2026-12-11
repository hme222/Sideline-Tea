import { Suspense } from "react";
import Link from "next/link";
import { getOptionalUser } from "@/lib/auth";
import { APP_NAME } from "@/lib/terms";
import { NavLink } from "./nav-link";
import { ThemeToggle } from "./theme-toggle";

export function SiteHeader() {
  return (
    <header className="site-header">
      <Link href="/" className="site-name">
        {APP_NAME}
      </Link>
      {/* Reading the session happens per request, so this part streams in. */}
      <Suspense fallback={null}>
        <HeaderLinks />
      </Suspense>
      <ThemeToggle />
    </header>
  );
}

async function HeaderLinks() {
  const user = await getOptionalUser();

  // Signed out: only the way in. The app's pages would just bounce her to sign-in.
  if (!user) {
    return (
      <nav aria-label="Account" className="account">
        <NavLink href="/sign-in">Sign in</NavLink>
        <span className="only-wide">
          <NavLink href="/sign-up">Create account</NavLink>
        </span>
      </nav>
    );
  }

  // On a phone this is the tab bar along the bottom, where a thumb reaches. On a wide screen it
  // is the row in the header. Four places, by the moment she is in: deciding, catching up,
  // looking back, and the quiet settings.
  return (
    <nav aria-label="Main" className="main-nav">
      <NavLink href="/games">This week</NavLink>
      <NavLink href="/tea">The tea</NavLink>
      <NavLink
        href="/season"
        alsoFor={["/picks", "/stats", "/recap", "/history"]}
      >
        My season
      </NavLink>
      <NavLink href="/settings">Settings</NavLink>
    </nav>
  );
}
