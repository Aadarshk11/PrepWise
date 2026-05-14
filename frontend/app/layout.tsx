import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "PrepWise AI",
  description: "A simple AI interview copilot for students",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body style={{ margin: 0 }}>{children}</body>
    </html>
  );
}
