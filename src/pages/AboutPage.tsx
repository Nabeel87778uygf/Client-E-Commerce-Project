import { useState } from "react";
import Icon from "@/components/icons/Icon";
import Button from "@/components/ui/Button";
import SectionTitle from "@/components/ui/SectionTitle";
import TrustBadges from "@/components/ui/TrustBadges";
import type { Page } from "@/types";
import {
  images,
  WHATSAPP_URL,
  WHATSAPP_NUMBER,
  STORE_EMAIL,
  STORE_PHONE,
  STORE_NAME,
  BUSINESS_HOURS,
} from "@/data";
import { saveContactMessage } from "@/lib/db";

interface AboutPageProps {
  go: (p: Page) => void;
}

export default function AboutPage({ go }: AboutPageProps) {
  return (
    <main>
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-16 sm:px-6 lg:grid-cols-2">
        <div>
          <SectionTitle
            eyebrow="Our story"
            title="Better finds, made easier"
            copy={`${STORE_NAME} is a Pakistani online store built around a simple belief: great everyday style should feel accessible, trustworthy and personal.`}
          />
          <p className="leading-7 text-stone-600">
            We curate watches, comfortable slippers, quality-checked thrift
            shoes and beauty essentials at fair prices. Every product is selected
            carefully, presented honestly and supported by a real team available
            24/7 on WhatsApp.
          </p>
          <div className="mt-8 grid grid-cols-3 gap-4">
            <div>
              <strong className="font-display text-3xl">10k+</strong>
              <span className="block text-xs text-stone-500">
                Orders delivered
              </span>
            </div>
            <div>
              <strong className="font-display text-3xl">25+</strong>
              <span className="block text-xs text-stone-500">
                Cities served
              </span>
            </div>
            <div>
              <strong className="font-display text-3xl">4.8</strong>
              <span className="block text-xs text-stone-500">
                Average rating
              </span>
            </div>
          </div>
        </div>
        <img
          src={images.lifestyle}
          alt={`The ${STORE_NAME} collection`}
          className="aspect-[4/3] w-full rounded-[2rem] object-cover"
        />
      </section>
      <TrustBadges />
    </main>
  );
}

// ─── Contact Page ─────────────────────────────────────────────────────────────

interface ContactPageProps {
  go: (p: Page) => void;
}

type FormState = "idle" | "sending" | "success" | "error";

export function ContactPage({ go }: ContactPageProps) {
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [message, setMessage] = useState("");
  const [formState, setFormState] = useState<FormState>("idle");
  const [sentWaUrl, setSentWaUrl] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !mobile.trim() || !message.trim()) return;

    setFormState("sending");

    try {
      // 1. Save in admin records / local db & MySQL
      await saveContactMessage({
        name: name.trim(),
        mobile: mobile.trim(),
        message: message.trim(),
      });

      // 2. Format WhatsApp message
      const text = `Assalam-o-Alaikum ${STORE_NAME},\n\nName: ${name.trim()}\nMobile: ${mobile.trim()}\nMessage: ${message.trim()}`;
      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
      setSentWaUrl(waUrl);

      // 3. Open WhatsApp in new tab / mobile app
      window.open(waUrl, "_blank");

      setFormState("success");
      setName("");
      setMobile("");
      setMessage("");
    } catch {
      setFormState("error");
    }
  };

  return (
    <main>
      {/* ─── Hero Banner ─── */}
      <section className="bg-stone-100">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <SectionTitle
            eyebrow="We're here to help"
            title="Let's talk"
            copy="For fastest support, message our team on WhatsApp. We are available 24/7 — every day of the week."
          />
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Button variant="green">
              <Icon name="whatsapp" />
              Start a WhatsApp chat
            </Button>
          </a>
        </div>
      </section>

      {/* ─── Contact Details + Form ─── */}
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2">

        {/* Left — Contact Details */}
        <div className="space-y-6">
          <h2 className="font-display text-3xl font-semibold">Contact details</h2>

          {/* WhatsApp / Phone */}
          <div className="flex items-start gap-4 rounded-2xl border border-stone-200 bg-white p-5">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <Icon name="whatsapp" size={20} />
            </div>
            <div>
              <p className="text-sm font-semibold text-stone-500 uppercase tracking-wider">
                WhatsApp / Phone
              </p>
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 block text-lg font-bold text-stone-950 transition hover:text-emerald-700"
              >
                {STORE_PHONE}
              </a>
            </div>
          </div>

          {/* Email */}
          <div className="flex items-start gap-4 rounded-2xl border border-stone-200 bg-white p-5">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <Icon name="mail" size={20} />
            </div>
            <div>
              <p className="text-sm font-semibold text-stone-500 uppercase tracking-wider">
                Email
              </p>
              <a
                href={`mailto:${STORE_EMAIL}`}
                className="mt-1 block text-lg font-bold text-stone-950 transition hover:text-emerald-700"
              >
                {STORE_EMAIL}
              </a>
            </div>
          </div>

          {/* Business Hours */}
          <div className="flex items-start gap-4 rounded-2xl border border-stone-200 bg-white p-5">
            <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700">
              <Icon name="clock" size={20} />
            </div>
            <div>
              <p className="text-sm font-semibold text-stone-500 uppercase tracking-wider">
                Business hours
              </p>
              <p className="mt-1 text-lg font-bold text-stone-950">
                {BUSINESS_HOURS}
              </p>
              <p className="text-sm text-emerald-700 font-medium">
                Always available — day & night 🟢
              </p>
            </div>
          </div>
        </div>

        {/* Right — Contact Form */}
        <div>
          <h2 className="font-display text-3xl font-semibold mb-6">Send a message</h2>

          {formState === "success" ? (
            /* ─── Success State ─── */
            <div className="flex flex-col items-center justify-center rounded-3xl bg-emerald-50 p-10 text-center border border-emerald-200">
              <div className="flex size-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <Icon name="whatsapp" size={32} />
              </div>
              <h3 className="mt-4 font-display text-2xl font-semibold text-stone-950">
                WhatsApp Chat Open Ho Gayi!
              </h3>
              <p className="mt-2 text-stone-600 max-w-sm">
                Aapka message WhatsApp par redirect kar diya gaya hai. Agar chat khud open nahi hui toh neeche button dabayein:
              </p>
              {sentWaUrl && (
                <a
                  href={sentWaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-5"
                >
                  <Button variant="green">
                    <Icon name="whatsapp" size={18} />
                    Open WhatsApp Chat
                  </Button>
                </a>
              )}
              <Button
                className="mt-4"
                variant="outline"
                onClick={() => setFormState("idle")}
              >
                Send another message
              </Button>
            </div>
          ) : (
            /* ─── Contact Form ─── */
            <form
              onSubmit={handleSubmit}
              className="grid gap-4 rounded-3xl bg-stone-50 p-6 border border-stone-200"
            >
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-stone-700">
                  Your Name *
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Apna naam likhein"
                  className="min-h-12 w-full rounded-xl border border-stone-300 bg-white px-4 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-stone-700">
                  Mobile Number *
                </label>
                <input
                  required
                  type="tel"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  placeholder="e.g. 0332 5321562"
                  className="min-h-12 w-full rounded-xl border border-stone-300 bg-white px-4 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20"
                />
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-stone-700">
                  Message *
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Aap kaise help chahte hain?"
                  className="w-full rounded-xl border border-stone-300 bg-white p-4 outline-none transition focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/20 resize-none"
                />
              </div>

              {formState === "error" && (
                <p className="text-sm text-red-600">
                  Kuch masla hua. Dobara try karein ya WhatsApp karein.
                </p>
              )}

              <Button
                type="submit"
                variant="green"
                disabled={formState === "sending"}
                className="w-full"
              >
                {formState === "sending" ? (
                  <>
                    <span className="size-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                    Opening WhatsApp...
                  </>
                ) : (
                  <>
                    <Icon name="whatsapp" size={18} />
                    Send via WhatsApp
                  </>
                )}
              </Button>

              <p className="text-center text-xs text-stone-500">
                Message submit karte hi direct humare WhatsApp (<b>{STORE_PHONE}</b>) par chat open ho jayegi.
              </p>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
