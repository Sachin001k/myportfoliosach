import type { Metadata, Viewport } from "next";
import { Shippori_Mincho, Zen_Kaku_Gothic_New } from "next/font/google";
import "./globals.css";

const display = Shippori_Mincho({ subsets: ["latin"], weight: ["500", "700"], variable: "--display" });
const text = Zen_Kaku_Gothic_New({ subsets: ["latin"], weight: ["400", "500", "700"], variable: "--text" });

export const metadata: Metadata = {
  title: "Sachin Kumar, software engineer",
  description: "Sachin Kumar builds web and mobile apps and the backends behind them. Software Development Engineer at Athena Education, Mumbai.",
};
export const viewport: Viewport = { themeColor: "#0c1330" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${text.variable}`}>
      <body>{children}</body>
    </html>
  );
}
