import Icon from "@/components/icons/Icon";
import type { IconName } from "@/components/icons/Icon";

const trustItems: [IconName, string, string][] = [
  ["truck", "Nationwide Delivery", "Across Pakistan"],
  ["star", "Premium Quality", "100% genuine products"],
  ["refresh", "Easy Exchange", "Simple 7-day policy"],
  ["whatsapp", "WhatsApp Support", "Quick human help"],
  ["shield", "Secure Shopping", "Your data is protected"],
];

export default function TrustBadges() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
      <div className="grid grid-cols-2 gap-4 border-y border-stone-200 py-10 md:grid-cols-5">
        {trustItems.map(([icon, title, copy]) => (
          <div
            key={title}
            className="flex flex-col items-center px-2 text-center"
          >
            <div className="mb-3 flex size-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-800">
              <Icon name={icon} />
            </div>
            <strong className="text-sm">{title}</strong>
            <span className="mt-1 text-xs text-stone-500">{copy}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
