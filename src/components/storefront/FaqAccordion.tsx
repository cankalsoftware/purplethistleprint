"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface FaqItem {
  question?: string;
  answer?: string;
}

interface FaqAccordionProps {
  items: FaqItem[];
}

export function FaqAccordion({ items }: FaqAccordionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        return (
          <div
            key={`${item.question ?? idx}`}
            className="rounded-2xl border border-thistle-900/10 bg-white transition-shadow hover:shadow-xs"
          >
            <button
              type="button"
              onClick={() => setOpenIndex(isOpen ? null : idx)}
              aria-expanded={isOpen}
              className="flex w-full items-start justify-between gap-4 p-6 text-left"
            >
              <span className="font-serif text-xl font-semibold text-thistle-950">
                {item.question}
              </span>
              <ChevronDown
                className={`mt-1 h-5 w-5 shrink-0 text-thistle-700 transition-transform ${
                  isOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {isOpen ? (
              <div className="border-t border-thistle-900/10 px-6 pb-6 pt-3 text-sm leading-relaxed text-stone">
                {item.answer}
              </div>
            ) : null}
          </div>
        );
      })}
    </div>
  );
}
