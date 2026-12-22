import * as m from "../paraglide/messages";

// Menu items for HOT Portal navigation
export interface MenuItem {
  id: string;
  label: () => string;
  href?: string;
  description?: string;
  external?: boolean;
  requiresAuth?: boolean;
  icon?: string;
  children?: MenuItem[];
}

export const MAIN_MENU_ITEMS: MenuItem[] = [
  {
    id: "tools",
    label: m.section_tools,
    requiresAuth: true,
    children: [
      { id: "imagery", label: m.section_imagery, href: "/imagery" },
      { id: "mapping", label: m.section_mapping, href: "/mapping" },
      { id: "field", label: m.section_field, href: "/field" },
      { id: "data", label: m.section_data, href: "/data" },
    ],
  },
  {
    id: "plans",
    label: m.section_plan,
    href: "/plan",
    requiresAuth: false,
  },
  {
    id: "marketplace",
    label: m.section_marketplace,
    href: "/marketplace",
    requiresAuth: false,
  },
];

export const getVisibleMenuItems = (
  items: MenuItem[],
  isAuthenticated = false,
): MenuItem[] => {
  return items.filter((item) => {
    if (item.requiresAuth && !isAuthenticated) return false;
    return true;
  });
};
