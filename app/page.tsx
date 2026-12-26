import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import stockList from "../Pegasus Size and Stock Snapshot, 8 December 2026.json";
import { SizeGrid } from "./size-grid";

// Save the real shoe photo at public/pegasus-43.jpg and it replaces the
// stand-in and its credit line.
const PHOTO = "pegasus-43.jpg";
const STAND_IN = "pegasus-32-stand-in.jpg";

export default function Page() {
  const shoe = stockList[0];
  const sizes = [...stockList].sort((a, b) => a.display_order - b.display_order);
  const price = new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(shoe.price);
  const hasPhoto = existsSync(join(process.cwd(), "public", PHOTO));

  return (
    <main className="mx-auto max-w-[480px]">
      {/* The box is always 375px tall, so nothing below moves while the photo loads. */}
      <div className="relative h-[375px] w-full overflow-hidden bg-photo">
        <div className={`absolute inset-x-0 top-0 ${hasPhoto ? "bottom-0" : "bottom-8"}`}>
          <Image
            src={`/${hasPhoto ? PHOTO : STAND_IN}`}
            alt={
              hasPhoto
                ? shoe.product_name
                : "Stand-in photo: an orange Nike Air Zoom Pegasus 32 seen from the side"
            }
            data-testid="main-photo"
            fill
            sizes="(max-width: 480px) 100vw, 480px"
            preload
            className="object-contain"
          />
        </div>
        {!hasPhoto && (
          <p className="absolute inset-x-0 bottom-0 flex h-8 items-center px-4 text-[10px]/4 text-neutral-700">
            <span>
              Stand-in: Pegasus 32.{" "}
              <a className="underline" href="https://www.flickr.com/photos/37818606@N00/19764134960">
                Photo
              </a>{" "}
              by Franklin Heijnen,{" "}
              <a className="underline" href="https://creativecommons.org/licenses/by-sa/2.0/">
                CC BY-SA 2.0
              </a>
              , cropped
            </span>
          </p>
        )}
      </div>

      <header className="p-4">
        <h1 className="text-2xl/7 font-extrabold tracking-tight [font-stretch:115%]">
          {shoe.product_name}
        </h1>
        <p className="mt-1 text-sm/5 text-neutral-600">{shoe.colorway}</p>
        <p data-testid="price" className="mt-2 h-6 text-xl/6 font-semibold whitespace-nowrap">
          {price}
        </p>
      </header>

      <SizeGrid sizes={sizes} />

      <section className="px-4 py-6">
        <h2 className="text-xl/7 font-bold">Tech details</h2>
        <p className="mt-3 text-base/6 text-neutral-600">Tech copy goes here.</p>
      </section>

      <section className="px-4 py-6">
        <h2 className="text-xl/7 font-bold">Reviews</h2>
        <p className="mt-4 text-base/6 text-neutral-600">No reviews yet.</p>
      </section>
    </main>
  );
}
