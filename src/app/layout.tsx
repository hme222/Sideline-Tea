import type { Metadata } from "next";
import { SiteHeader } from "@/components/site-header";
import { APP_NAME, PITCH, TAGLINE } from "@/lib/terms";
import "./globals.css";

export const metadata: Metadata = {
  title: APP_NAME,
  description: `${TAGLINE} ${PITCH}`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        <main>{children}</main>
        <footer className="site-footer">
          {/* A plain link on purpose: the style guide is a static page, not an app route. */}
          <a href="/design-system">Design system</a>
        </footer>
      </body>
    </html>
  );
}
