import "./globals.css";
import Header from "@/component/admin/Header";
import Sidebar from "@/component/admin/Sidebar";
import { AdminThemeProvider } from "@/component/admin/AdminThemeProvider";
import GlobalImageFallback from "@/component/common/GlobalImageFallback";
import { Toaster } from 'sonner'
import { getProfile } from "@/utils/serverApi";
import { redirect } from "next/navigation";
import { cookies, headers } from "next/headers";

const THEME_INIT_SCRIPT = `(function(){try{var s=localStorage.getItem("nestro_admin_theme");var m=document.cookie.match(/(?:^|; )nestro_admin_theme=([^;]+)/);var t=(s==="light"||s==="dark")?s:(m?m[1]:"dark");var r=document.documentElement;if(t==="light"){r.classList.add("admin-light");r.classList.remove("dark");}else{r.classList.add("dark");r.classList.remove("admin-light");}}catch(e){}})();`;

export const metadata = {
  title: "Nestro Admin - Store Command Center",
  description: "Nestro Admin Dashboard",
};

export default async function RootLayout({ children }) {
  const headersList = await headers();
  const pathname = headersList.get("x-pathname") || "";
  const isLoginPage = pathname === "/admin/login";

  const cookieStore = await cookies();
  const cookieTheme = cookieStore.get("nestro_admin_theme")?.value;
  const initialTheme = cookieTheme === "light" ? "light" : "dark";
  const htmlThemeClass = initialTheme === "light" ? "admin-light" : "dark";

  if (isLoginPage) {
    return (
      <html lang="en" className="h-full antialiased" suppressHydrationWarning>
        <body suppressHydrationWarning>
          <Toaster position="top-right" richColors />
          {children}
        </body>
      </html>
    );
  }

  const user = await getProfile();
  if (!user?.success || !user?.data) return redirect("/admin/login");
  if (!["admin", "superadmin"].includes(user.data.role?.toLowerCase())) {
    return redirect("/login");
  }

  return (
    <html lang="en" className={`h-full antialiased ${htmlThemeClass}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full" suppressHydrationWarning>
        <AdminThemeProvider initialTheme={initialTheme}>
          <GlobalImageFallback />
          <Sidebar />
          <div className="flex-1 min-w-0 flex flex-col min-h-screen">
            <Toaster position="top-right" richColors />
            <Header user={user.data} />
            <main className="p-4 sm:p-6 flex-1 w-full max-w-[1600px] mx-auto">
              {children}
            </main>
          </div>
        </AdminThemeProvider>
      </body>
    </html>
  );
}