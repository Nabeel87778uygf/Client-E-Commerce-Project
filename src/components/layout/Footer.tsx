import Icon from "@/components/icons/Icon";
import type { Page } from "@/types";
import { WHATSAPP_URL, STORE_NAME, STORE_LOGO, STORE_EMAIL, STORE_PHONE } from "@/data";

interface FooterProps {
  go: (p: Page) => void;
}

export default function Footer({ go }: FooterProps) {
  return (
    <footer className="border-t border-stone-200 bg-stone-950 text-stone-400">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 sm:grid-cols-2 lg:grid-cols-4">
        {/* Brand */}
        <div>
          <button
            onClick={() => go("home")}
            className="inline-block rounded-2xl bg-white px-4 py-2.5 shadow-sm transition hover:scale-105 duration-200"
            title={STORE_NAME}
          >
            <img
              src={STORE_LOGO}
              alt={STORE_NAME}
              className="h-10 sm:h-11 w-auto object-contain"
            />
          </button>
          <p className="mt-4 text-sm leading-relaxed text-stone-400">
            Pakistan's favorite online store for lifestyle essentials. Premium watches, footwear, and beauty products delivered nationwide with Cash on Delivery.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <span className="flex size-9 items-center justify-center rounded-full bg-stone-900 text-stone-400">
              <Icon name="instagram" size={16} />
            </span>
            <span className="flex size-9 items-center justify-center rounded-full bg-stone-900 text-stone-400">
              <Icon name="facebook" size={16} />
            </span>
            <span className="flex size-9 items-center justify-center rounded-full bg-stone-900 text-stone-400">
              <Icon name="tiktok" size={16} />
            </span>
          </div>
        </div>

        {/* Quick links */}
        <div>
          <strong className="text-sm text-white">Quick links</strong>
          <div className="mt-4 grid gap-3 text-sm">
            {[
              ["Home", "home"],
              ["Shop collection", "shop"],
              ["Track your order", "track"],
              ["About us", "about"],
              ["Contact support", "contact"],
            ].map(([label, target]) => (
              <button
                key={label}
                onClick={() => go(target as Page)}
                className="text-left transition hover:text-emerald-400"
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Customer support */}
        <div>
          <strong className="text-sm text-white">Customer support</strong>
          <div className="mt-4 grid gap-3 text-sm">
            <button
              onClick={() => go("track")}
              className="text-left font-semibold text-emerald-400 transition hover:text-emerald-300"
            >
              Track Order Live
            </button>
            <button
              onClick={() => go("contact")}
              className="text-left transition hover:text-emerald-400"
            >
              Contact us
            </button>
            <a
              href={WHATSAPP_URL}
              className="transition hover:text-emerald-400"
            >
              WhatsApp Support
            </a>
            <span className="cursor-pointer transition hover:text-emerald-400">
              Shipping policy
            </span>
            <span className="cursor-pointer transition hover:text-emerald-400">
              Return & exchange
            </span>
          </div>
        </div>

        {/* Get in touch */}
        <div>
          <strong className="text-sm text-white">Get in touch</strong>
          <div className="mt-4 grid gap-3 text-sm">
            <a
              href={WHATSAPP_URL}
              className="flex items-center gap-2 transition hover:text-emerald-400"
            >
              <Icon name="whatsapp" size={16} />
              {STORE_PHONE}
            </a>
            <a
              href={`mailto:${STORE_EMAIL}`}
              className="flex items-center gap-2 transition hover:text-emerald-400"
            >
              <Icon name="mail" size={16} />
              {STORE_EMAIL}
            </a>
            <span className="flex items-center gap-2">
              <Icon name="clock" size={16} />
              Mon–Mon, 24/7
            </span>
          </div>
        </div>
      </div>

      <div className="border-t border-stone-900 px-4 py-6 text-xs text-stone-500">
        <div className="mx-auto flex max-w-7xl items-center justify-between">
          <span>© {new Date().getFullYear()} {STORE_NAME} Pakistan. All rights reserved.</span>
          {/* Subtle discreet lock icon for Admin Portal */}
          <button
            onClick={() => go("admin")}
            title="Admin Portal"
            className="opacity-20 hover:opacity-100 transition text-stone-500 hover:text-emerald-400 p-1"
          >
            <Icon name="shield" size={14} />
          </button>
        </div>
      </div>
    </footer>
  );
}
