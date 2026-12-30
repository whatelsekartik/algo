import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import "./studio.css";
import "./reference.css";
import "./atelier.css";
import "./practice.css";
import "./hundred/style.css";
import "./courses/courses.css";

export const metadata: Metadata = {
  title: "Algoground — Interactive Computer Science",
  description:
    "Explore data structures and algorithms through interactive visualizations, code and practice.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
