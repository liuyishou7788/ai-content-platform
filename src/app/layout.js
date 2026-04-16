import "./globals.css";
import Sidebar from "../components/Sidebar";

export const metadata = {
  title: "AI内容中台",
  description: "AI内容创作与运营管理平台",
};

export default function RootLayout({ children }) {
  return (
    <html lang="zh-CN">
      <body>
        <div className="app-container">
          <Sidebar />
          <main className="main-content">{children}</main>
        </div>
      </body>
    </html>
  );
}
