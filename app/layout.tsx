import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Nexa — One workspace. Every model.",
  description: "A unified AI chat workspace across every provider and model.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <head>
        <script
          // Runs before paint to avoid a light/dark flash, and before React hydrates.
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  var raw = window.localStorage.getItem('nexa:settings');
                  var theme = 'system';
                  if (raw) {
                    var parsed = JSON.parse(raw);
                    if (parsed && parsed.theme) theme = parsed.theme;
                  }
                  var resolved = theme;
                  if (theme === 'system') {
                    resolved = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
                  }
                  document.documentElement.setAttribute('data-theme', resolved);
                } catch (e) {}
              })();
            `,
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
