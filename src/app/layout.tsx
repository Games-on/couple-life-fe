import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Couple Life RPG — Ngôi Nhà Chung & Hành Trình Nhập Vai Đôi",
  description: "Biến mục tiêu cuộc sống, tích lũy tài chính và rèn luyện bản thân thành hành trình kiến tạo tổ ấm 2D thời gian thực.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="antialiased min-h-screen bg-[#14121f] text-slate-100 flex flex-col">
        {children}
      </body>
    </html>
  );
}
