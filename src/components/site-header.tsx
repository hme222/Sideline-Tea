import { Suspense } from "react";
import Link from "next/link";
import { signOut } from "@/app/auth-actions";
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
        <NavLink href="/sign-up">Create account</NavLink>
      </nav>
    );
  }

  return (
    <>
      <nav aria-label="Main" className="main-nav">
        {/* Three sections, by the moment she is in: deciding, catching up, looking back. */}
        <NavLink href="/games">This week</NavLink>
        <NavLink href="/tea">The tea</NavLink>
        <NavLink
          href="/season"
          alsoFor={["/picks", "/stats", "/recap", "/history"]}
        >
          My season
        </NavLink>
      </nav>
      <div className="account">
        <span>Hi, {user.displayName}</span>
        <form action={signOut}>
          <button type="submit" className="link-button">
            Sign out
          </button>
        </form>
      </div>
    </>
  );
}
