"use client";

// Applies the saved dark mode while the page is still loading, so it never flashes light first.
const code = `try{var a=JSON.parse(localStorage.getItem("met-demo-account-v1"));if(a&&a[0]&&a[0].darkMode)document.documentElement.setAttribute("data-theme","dark")}catch(e){}`;

export function ThemeScript() {
  return <script type={typeof window === "undefined" ? "text/javascript" : "text/plain"} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: code }} />;
}
