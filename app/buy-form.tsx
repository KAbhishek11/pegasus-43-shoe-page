"use client";

import { useEffect, useRef, useState } from "react";
import { SizeGrid, type Size } from "./size-grid";

const CTA = "bg-[#111] text-base/6 font-medium text-white active:bg-neutral-700";
const PILL =
  "flex h-[60px] w-full items-center justify-center gap-2 rounded-full focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black";

export function BuyForm({ sizes }: { sizes: Size[] }) {
  const form = useRef<HTMLFormElement>(null);
  const pageButton = useRef<HTMLButtonElement>(null);
  const [needsSize, setNeedsSize] = useState(false);
  const [added, setAdded] = useState<string | null>(null);
  const [favorite, setFavorite] = useState(false);
  const [barHidden, setBarHidden] = useState(false);

  // Hide the fixed bar while the in-page button is on screen above it.
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setBarHidden(entry.isIntersecting), {
      rootMargin: "0px 0px -62px 0px",
    });
    observer.observe(pageButton.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!added) return;
    const timer = setTimeout(() => setAdded(null), 3000);
    return () => clearTimeout(timer);
  }, [added]);

  // TODO: send the SKU to a real bag. For now this only confirms on screen.
  function addToBag(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const sku = new FormData(event.currentTarget).get("size");
    const size = sizes.find((s) => s.sku === sku);
    if (size) {
      setAdded(size.size_label);
      return;
    }
    setNeedsSize(true);
    form.current!.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
    form.current!.querySelector<HTMLInputElement>("input:enabled")?.focus({ preventScroll: true });
  }

  const label = added ? `Added ${added}` : "Add to Bag";

  return (
    <form
      ref={form}
      onSubmit={addToBag}
      onChange={() => {
        setNeedsSize(false);
        setAdded(null);
      }}
    >
      <SizeGrid sizes={sizes} needsSize={needsSize} />

      <div className="space-y-3 px-4 pb-6">
        <button ref={pageButton} type="submit" className={`${PILL} ${CTA}`}>
          {label}
        </button>
        <button
          type="button"
          aria-pressed={favorite}
          onClick={() => setFavorite(!favorite)}
          className={`${PILL} border border-line text-base/6 font-medium`}
        >
          Favorite
          <svg
            viewBox="0 0 24 24"
            className={`size-6 ${favorite ? "fill-black" : "fill-none"}`}
            stroke="currentColor"
            strokeWidth="1.5"
            aria-hidden="true"
          >
            <path d="M12 20 4.6 12.7a4.7 4.7 0 0 1 6.6-6.6l.8.8.8-.8a4.7 4.7 0 0 1 6.6 6.6Z" />
          </svg>
        </button>
      </div>

      <button
        type="submit"
        className={`fixed inset-x-0 bottom-0 z-10 mx-auto h-[62px] w-full max-w-[480px] focus-visible:outline-3 focus-visible:-outline-offset-6 focus-visible:outline-white ${CTA} ${barHidden ? "invisible" : ""}`}
      >
        {label}
      </button>

      <p role="status" className="sr-only">
        {added && `${added} added to bag`}
      </p>
    </form>
  );
}
