import type { Metadata, Viewport } from "next";
import { Kanit } from "next/font/google";

import "./globals.css";

const kanit = Kanit({
  variable: "--font-kanit",
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "ระบบบันทึกค่าแรงพนักงาน",
  description:
    "บันทึกงาน / OT และเบิกเงินล่วงหน้า พร้อมคำนวณค่าแรงรายงวด",
};

export const viewport: Viewport = {
  themeColor: "#ffd1d5",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="th" className={`${kanit.variable} h-full`}>
      <body className="flex min-h-full flex-col bg-cream font-sans text-ink antialiased">
        {children}
      </body>
    </html>
  );
}
