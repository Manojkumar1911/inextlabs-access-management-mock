import type { Metadata } from "next";
import "./globals.css";
import { PortalShell } from "@/components/layout/PortalShell";

export const metadata: Metadata = {
  title: "Access Management | iNextLabs",
  description: "iNextLabs Management Portal - Access Management",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><PortalShell>{children}</PortalShell></body></html>;
}
