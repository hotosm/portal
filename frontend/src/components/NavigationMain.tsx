import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  MAIN_MENU_ITEMS,
  type MenuItem,
  getVisibleMenuItems,
} from "../constants/menu";
import { useAuth } from "../contexts/AuthContext";
import { useLanguage } from "../contexts/LanguageContext";
import Button from "./shared/Button";
import Dropdown from "./shared/Dropdown";
import DropdownItem from "./shared/DropdownItem";

interface NavigationMainProps {
  layout?: "bar" | "drawer";
  onLinkClick?: () => void;
}

const ITEM_CLASSES = "nav-main-link text-hot-gray-800 text-sm px-sm py-xs";

function NavigationMain({ layout = "bar", onLinkClick }: NavigationMainProps) {
  const { isLogin } = useAuth();
  const { currentLanguage } = useLanguage();
  const location = useLocation();
  const navigate = useNavigate();
  const visibleItems = getVisibleMenuItems(MAIN_MENU_ITEMS, isLogin);

  // Check if path matches item, accounting for locale prefix
  const isActiveItem = (itemHref?: string) => {
    const pathname = location.pathname;
    // Remove locale prefix (e.g., /es, /en) to get base path
    const basePath = pathname.replace(/^\/[a-z]{2}(\/|$)/, "/");
    return basePath === itemHref || pathname === itemHref;
  };

  const renderLink = (item: MenuItem) => {
    const { href } = item;
    if (!href) return null;

    const isActive = isActiveItem(href);
    const linkContent = (
      <span className="flex items-center gap-2xs">
        {item.icon ? (
          <>
            {/* @ts-ignore */}
            <wa-icon
              class="nav-icon-regular"
              library="bootstrap"
              name={item.icon}
              style={{ fontSize: "16px" }}
            />
          </>
        ) : (
          <span className="inline-block w-4 lg:hidden" aria-hidden="true" />
        )}
        {item.label()}
      </span>
    );

    if (item.external) {
      return (
        <a
          key={item.id}
          className={`${ITEM_CLASSES} hover:no-underline`}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          onClick={onLinkClick}
        >
          {linkContent}
        </a>
      );
    }

    const localizedHref = `/${currentLanguage}${href}`;
    return (
      <NavLink
        key={item.id}
        className={`${ITEM_CLASSES} hover:no-underline ${
          isActive ? "font-bold" : ""
        }`}
        to={localizedHref}
        onClick={onLinkClick}
      >
        {linkContent}
      </NavLink>
    );
  };

  const renderDropdown = (item: MenuItem, children: MenuItem[]) => {
    const isActive = children.some((child) => isActiveItem(child.href));

    return (
      <Dropdown
        key={item.id}
        onSelect={(event) =>
          navigate(`/${currentLanguage}${event.detail.item.value}`)
        }
      >
        <Button
          slot="trigger"
          appearance="plain"
          withCaret
          className={`${ITEM_CLASSES} cursor-pointer ${isActive ? "font-bold" : ""}`}
        >
          {item.label()}
        </Button>
        {children.map((child) => {
          const isActiveChild = isActiveItem(child.href);
          return (
            <DropdownItem
              key={child.id}
              value={child.href}
              className={isActiveChild ? "font-bold" : ""}
              aria-current={isActiveChild ? "page" : undefined}
            >
              {child.label()}
            </DropdownItem>
          );
        })}
      </Dropdown>
    );
  };

  const renderGroup = (item: MenuItem, children: MenuItem[]) => {
    const isActive = children.some((child) => isActiveItem(child.href));
    const titleId = `nav-group-${item.id}`;

    return (
      <div key={item.id} className="flex flex-col gap-sm">
        <span
          id={titleId}
          className={`flex items-center gap-2xs px-sm py-xs text-sm text-hot-gray-500 ${
            isActive ? "font-bold" : ""
          }`}
        >
          <span className="inline-block w-4" aria-hidden="true" />
          {item.label()}
        </span>
        <ul
          aria-labelledby={titleId}
          className="m-0 flex list-none flex-col gap-sm p-0 pl-md"
        >
          {children.map((child) => (
            <li key={child.id} className="flex">
              {renderLink(child)}
            </li>
          ))}
        </ul>
      </div>
    );
  };

  return (
    <div className="flex gap-sm flex-col lg:flex-row">
      {visibleItems.map((item) => {
        if (!item.children) return renderLink(item);
        return layout === "drawer"
          ? renderGroup(item, item.children)
          : renderDropdown(item, item.children);
      })}
    </div>
  );
}

export default NavigationMain;
