import type { ComponentType, LazyExoticComponent } from "react";

export type RouteAccess = "public" | "guest" | "protected";

export interface AppRoute {
  path: string;
  title: string;
  description?: string;
  access: RouteAccess;
  component: LazyExoticComponent<ComponentType>;
}
