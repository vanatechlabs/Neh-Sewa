import Link from "next/link";
import "./globals.css";

// Shown only for URLs the locale proxy could not handle. Every normal
// 404 is rendered by app/[locale]/not-found.tsx in the visitor's language.
export default function GlobalNotFound() {
  return (
    <html lang="en">
      <body className="flex min-h-svh items-center justify-center bg-night p-6 text-ivory">
        <main className="max-w-md text-center">
          <p className="eyebrow mx-auto text-ember">404</p>
          <h1 className="mt-6 font-serif text-display font-medium">Page not found</h1>
          <p lang="hi" className="mt-2 text-xl text-sand">
            पेज नहीं मिला
          </p>
          <div className="mt-10 flex justify-center gap-3">
            <Link href="/en" className="rounded-full bg-saffron px-6 py-3 font-bold text-night">
              Home
            </Link>
            <Link href="/hi" className="rounded-full border border-ivory/30 px-6 py-3 font-bold">
              होम
            </Link>
          </div>
        </main>
      </body>
    </html>
  );
}
