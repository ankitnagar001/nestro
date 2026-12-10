import { NextResponse } from "next/server";

export function proxy(request) {

    const token = request.cookies.get("jwt")?.value;
    const { pathname } = request.nextUrl;

    const requestHeaders = new Headers(request.headers);
    requestHeaders.set("x-pathname", pathname);

    if (pathname === "/admin/login") {
        return NextResponse.next({ request: { headers: requestHeaders } });
    }

    const protectRoutes = ["/checkout", "/profile", "/admin"];

    const isProtected = protectRoutes.some((route) =>
        pathname.startsWith(route)
    );

    if (isProtected && !token) {
        const loginUrl = pathname.startsWith("/admin") ? "/admin/login" : "/login";
        return NextResponse.redirect(new URL(loginUrl, request.url));
    }

    return NextResponse.next({ request: { headers: requestHeaders } });
}

export const config = {
    matcher: [
        "/checkout/:path*",
        "/admin/:path*",
        "/profile/:path*"
    ],
};