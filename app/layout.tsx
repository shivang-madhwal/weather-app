import type { Metadata } from "next";
import "./globals.css";
import "./atmosphere.css";
import "./compact.css";
import "./places-toolbar.css";
export const metadata: Metadata = {
  title: "Weatherwise — A little closer to the sky",
  description:
    "Your local weather, thoughtfully forecast. Live conditions, hourly outlooks and seven-day forecasts around the world.",
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
