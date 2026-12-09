import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { APP_NAME, PITCH, TAGLINE } from "@/lib/terms";

export const metadata: Metadata = {
  title: APP_NAME,
  description: `${TAGLINE} ${PITCH}`,
};

// Applies a saved light/dark choice before the first paint, so the page never flashes.
const APPLY_SAVED_MODE = `try{var m=localStorage.getItem("mode");if(m==="light"||m==="dark")document.documentElement.dataset.mode=m}catch(e){}`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // The saved mode is set on <html> before React loads, so the attribute can differ from the server's.
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* All styling comes from these two files. tokens.css holds every design token;
            ui.css holds the shared components and reads only those tokens. The style
            guide at /design-system loads the same two files. */}
        {/* eslint-disable-next-line @next/next/no-css-tags -- shared with the static style guide */}
        <link rel="stylesheet" href="/tokens.css" />
        {/* eslint-disable-next-line @next/next/no-css-tags -- shared with the static style guide */}
        <link rel="stylesheet" href="/ui.css" />
        <script dangerouslySetInnerHTML={{ __html: APPLY_SAVED_MODE }} />
      </head>
      <body>
        <SiteHeader />
        <main>{children}</main>
        <footer className="site-footer">
          {/* A plain link on purpose: the style guide is a static page, not an app route. */}
          <a href="/design-system">Design system</a>
          <span>Photos by Dave Adamson and James Hoey on Unsplash.</span>
        </footer>
      </body>
    </html>
  );
}
