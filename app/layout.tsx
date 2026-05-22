import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: "Sultan Eshqi | Flutter Developer",
  description: "Portfolio and apps by Sultan Eshqi - Flutter Developer",
  keywords: ["Flutter", "Mobile Developer", "Android", "Apps"],
  openGraph: {
    title: "Sultan Eshqi | Flutter Developer",
    description: "Portfolio and apps by Sultan Eshqi",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" className={inter.variable}>
      <body className="antialiased">
        <div className="animated-bg">
          <div className="orb orb-1" />
          <div className="orb orb-2" />
          <div className="orb orb-3" />
        </div>
        <div className="grid-pattern fixed inset-0 z-0 pointer-events-none" />
        <div className="relative z-10">
          {children}
        </div>
        <Toaster
          position="bottom-right"
          toastOptions={{
            style: {
              background: "rgba(26, 26, 46, 0.97)",
              color: "white",
              border: "1px solid rgba(108, 92, 231, 0.3)",
              backdropFilter: "blur(10px)",
              borderRadius: "12px",
            },
            success: {
              iconTheme: {
                primary: "#00CEC9",
                secondary: "white",
              },
            },
          }}
        />
      </body>
    </html>
  );
}
