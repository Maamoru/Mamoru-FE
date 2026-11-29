import { Suspense, useEffect } from "react";
import { Route, Routes, useLocation } from "react-router-dom";
import { LoadingSpinner } from "@/components/common";
import { MainLayout } from "@/components/layout";
import { APP_ROUTES, applyPageSeo } from "@/config";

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

  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        <Route element={<MainLayout />}>
          {APP_ROUTES.map((route) => {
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
      </Routes>
    </Suspense>
  );
}
