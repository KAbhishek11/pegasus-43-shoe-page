import { existsSync } from "node:fs";
import { join } from "node:path";
import Image from "next/image";
import stockList from "../Pegasus Size and Stock Snapshot, 8 December 2026.json";
import { BuyForm } from "./buy-form";
import { ProductDetails, Reviews } from "./details";
import { SiteHeader } from "./site-header";

// Save the real shoe photo at public/pegasus-43.jpg and it replaces the
// stand-in, which is credited in PHOTO_CREDITS.md.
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
    <>
      <SiteHeader />
      <main className="mx-auto max-w-[375px] pb-[62px]">
        {/* The box is always 375px tall, so nothing below moves while the photo loads. */}
        <div className="relative h-[375px] w-full overflow-hidden bg-photo">
          <Image
            src={`/${hasPhoto ? PHOTO : STAND_IN}`}
            alt={
              hasPhoto
                ? shoe.product_name
                : "Stand-in photo: an orange Nike Air Zoom Pegasus 32 seen from the side"
            }
            data-testid="main-photo"
            fill
            sizes="(max-width: 375px) 100vw, 375px"
            preload
            quality={70}
            className="object-contain"
          />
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

        <BuyForm sizes={sizes} />

        <ProductDetails shoe={shoe} />
        <Reviews />
        <p className="px-4 py-6 text-center text-xs/5 text-neutral-600">
          Design demo. Not an official Nike page.
        </p>
      </main>
    </>
  );
}
