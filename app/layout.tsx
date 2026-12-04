import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "QUICKCART | Gaya",
  description: "Groceries and daily essentials delivered in Gaya.",
  applicationName: "QUICKCART",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "QUICKCART" }
};
export const viewport: Viewport = {
  themeColor: "#16a34a",
  width: "device-width",
  initialScale: 1
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
