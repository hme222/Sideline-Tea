import { Suspense } from "react";
import Link from "next/link";
import { signOut } from "@/app/auth-actions";
import { getOptionalUser } from "@/lib/auth";
import { APP_NAME } from "@/lib/terms";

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
    </header>
  );
}

async function HeaderLinks() {
  const user = await getOptionalUser();

  // Signed out: only the way in. The app's pages would just bounce her to sign-in.
  if (!user) {
    return (
      <nav aria-label="Account" className="account">
        <Link href="/sign-in">Sign in</Link>
        <Link href="/sign-up">Create account</Link>
      </nav>
    );
  }

  return (
    <>
      <nav aria-label="Main">
        <Link href="/games">Games</Link>
        <Link href="/picks">My picks</Link>
        <Link href="/tea">Today&rsquo;s tea</Link>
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
