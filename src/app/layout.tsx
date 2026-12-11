// The real root layout (with <html> and <body>) lives in app/[locale]/layout.tsx.
// This file exists so that app/not-found.tsx can render for URLs outside a locale.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}
