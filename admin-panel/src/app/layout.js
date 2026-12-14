import "./globals.css";
import StoreProvider from "./StoreProvider";

export const metadata = {
  title: "Central CMS | Admin Panel",
  description: "Manage multiple websites from one centralized dashboard",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-slate-50 antialiased">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}