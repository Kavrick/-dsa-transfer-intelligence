
import "./globals.css";

export const metadata = {
  title: "KAVRICK ATHLETE PARTNERS",
  description:
    "Connecting college football talent with opportunities across every level of the game.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
