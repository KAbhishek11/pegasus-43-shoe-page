"use client";

import { useEffect, useRef, useState } from "react";
import { SizeGrid, type Size } from "./size-grid";

const CTA = "bg-[#111] text-base/6 font-medium text-white active:bg-neutral-700";
const PILL =
  "flex h-[60px] w-full items-center justify-center gap-2 rounded-full focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-black";

export function BuyForm({ sizes }: { sizes: Size[] }) {
  const form = useRef<HTMLFormElement>(null);
  const pageButton = useRef<HTMLButtonElement>(null);
  // Start on the size with the most pairs, so Add to Bag works straight away.
  const [defaultSize] = useState(() =>
    sizes
      .filter((size) => size.in_stock)
      .reduce<Size | undefined>((a, b) => (a && a.stock_quantity >= b.stock_quantity ? a : b), undefined),
  );
  const [selected, setSelected] = useState(defaultSize);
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

  // The browser may restore an earlier choice, or the shopper may tap a size
  // before the page is interactive, so read what is really checked.
  useEffect(() => setSelected(checkedSize(form.current!)), []);

  function checkedSize(element: HTMLFormElement) {
    const sku = new FormData(element).get("size");
    return sizes.find((size) => size.sku === sku);
  }

  // TODO: send the SKU to a real bag. For now this only confirms on screen.
  function addToBag(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const size = checkedSize(event.currentTarget);
    if (size) setAdded(size.size_label);
  }

  let label: React.ReactNode = "Sold out";
  if (added) label = `Added ${added}`;
  else if (selected)
    label = (
      <>
        Add to Bag <span className="ml-2 font-normal text-neutral-300">{selected.size_label}</span>
      </>
    );

  return (
    <form
      ref={form}
      onSubmit={addToBag}
      onChange={(event) => {
        setSelected(checkedSize(event.currentTarget));
        setAdded(null);
      }}
    >
      <SizeGrid sizes={sizes} defaultSku={defaultSize?.sku} />

      <div className="space-y-3 px-4 pb-6">
        <button ref={pageButton} type="submit" disabled={!selected} className={`${PILL} ${CTA}`}>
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
        disabled={!selected}
        className={`fixed inset-x-0 bottom-0 z-10 mx-auto h-[62px] w-full max-w-[375px] focus-visible:outline-3 focus-visible:-outline-offset-6 focus-visible:outline-white ${CTA} ${barHidden ? "invisible" : ""}`}
      >
        {label}
      </button>

      <p role="status" className="sr-only">
        {added && `${added} added to bag`}
      </p>
    </form>
  );
}
