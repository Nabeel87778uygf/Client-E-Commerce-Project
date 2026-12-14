import { useState } from "react";
import Icon from "@/components/icons/Icon";
import type { Page } from "@/types";
import { WHATSAPP_URL, STORE_NAME, STORE_LOGO } from "@/data";

interface HeaderProps {
  page: Page;
  go: (p: Page) => void;
  cartCount: number;
}

const navItems: [string, Page][] = [
  ["Home", "home"],
  ["Shop", "shop"],
  ["Track Order", "track"],
  ["About Us", "about"],
  ["Contact", "contact"],
];

export default function Header({ page, go, cartCount }: HeaderProps) {
  const [open, setOpen] = useState(false);

  return (
    <>

      {/* Main header */}
      <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur shadow-xs">
        <div className="mx-auto flex h-18 sm:h-20 max-w-7xl items-center justify-between px-4 sm:px-6">
          {/* Logo */}
          <button
            onClick={() => go("home")}
            className="flex items-center transition hover:opacity-90 duration-200 py-1"
            title={STORE_NAME}
          >
            <img
              src={STORE_LOGO}
              alt={STORE_NAME}
              className="h-9 sm:h-10 md:h-11 w-auto object-contain max-w-[140px] sm:max-w-[170px]"
            />
          </button>

          {/* Desktop navigation */}
          <nav className="hidden items-center gap-7 lg:flex">
            {navItems.map(([label, target]) => (
              <button
                key={label}
                onClick={() => go(target)}
                className={`text-sm font-medium transition hover:text-emerald-700 ${
                  page === target ? "text-emerald-700 font-bold" : "text-stone-700"
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1">
            <button
              aria-label="Search"
              onClick={() => go("shop")}
              className="rounded-full p-3 transition hover:bg-stone-100"
            >
              <Icon name="search" />
            </button>
            <button
              aria-label="Cart"
              onClick={() => go("cart")}
              className="relative rounded-full p-3 transition hover:bg-stone-100"
            >
              <Icon name="bag" />
              <span className="absolute right-0 top-0 flex size-5 items-center justify-center rounded-full bg-emerald-800 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            </button>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="ml-2 hidden min-h-11 items-center gap-2 rounded-full bg-emerald-800 px-5 text-sm font-semibold text-white transition hover:bg-emerald-900 sm:flex"
            >
              <Icon name="whatsapp" size={18} />
              WhatsApp
            </a>
            <button
              aria-label="Menu"
              onClick={() => setOpen(!open)}
              className="ml-1 rounded-full p-3 lg:hidden"
            >
              <Icon name={open ? "close" : "menu"} />
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {open && (
          <div className="animate-slide-down border-t border-stone-100 bg-white px-4 py-4 lg:hidden">
            {navItems.map(([label, target]) => (
              <button
                key={label}
                onClick={() => {
                  go(target);
                  setOpen(false);
                }}
                className="block w-full border-b border-stone-100 py-3 text-left font-medium transition hover:text-emerald-700"
              >
                {label}
              </button>
            ))}
            <div className="pt-3">
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-full bg-emerald-800 px-5 py-3 text-sm font-semibold text-white"
              >
                <Icon name="whatsapp" size={18} />
                Chat on WhatsApp
              </a>
            </div>
          </div>
        )}
      </header>
    </>
  );
}
