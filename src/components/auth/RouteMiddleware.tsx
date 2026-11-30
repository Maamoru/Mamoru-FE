import { Suspense, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { LoadingSpinner } from "@/components/common";
import { MainLayout } from "@/components/layout";
import { APP_ROUTES, applyPageSeo } from "@/config";
import { AuthGuard } from "./AuthGuard";
import { GuestGuard } from "./GuestGuard";

export function RouteMiddleware() {
  const { pathname } = useLocation();

  useEffect(() => {
    const matched =
      APP_ROUTES.find((route) => route.path === pathname) ??
      APP_ROUTES.find((route) => route.path === "*");

    if (matched) {
      applyPageSeo({
        title: matched.title,
        description: matched.description,
      });
    }
  }, [pathname]);

  const publicRoutes = APP_ROUTES.filter((route) => route.access === "public");
  const guestRoutes = APP_ROUTES.filter((route) => route.access === "guest");
  const protectedRoutes = APP_ROUTES.filter(
    (route) => route.access === "protected",
  );

  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        <Route element={<MainLayout />}>
          {publicRoutes.map((route) => {
            const PageComponent = route.component;
            return (
              <Route
                key={route.path}
                path={route.path}
                element={<PageComponent />}
              />
            );
          })}

          <Route element={<GuestGuard />}>
            {guestRoutes.map((route) => {
              const PageComponent = route.component;
              return (
                <Route
                  key={route.path}
                  path={route.path}
                  element={<PageComponent />}
                />
              );
            })}
          </Route>

          <Route element={<AuthGuard />}>
            {protectedRoutes.map((route) => {
              const PageComponent = route.component;
              return (
                <Route
                  key={route.path}
                  path={route.path}
                  element={<PageComponent />}
                />
              );
            })}
          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
