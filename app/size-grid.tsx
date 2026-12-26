export type Size = {
  sku: string;
  size_label: string;
  in_stock: boolean;
  stock_quantity: number;
  stock_status: string;
};

// Native radio buttons: one size at a time, keyboard support, and `disabled`
// makes sold-out sizes untappable. Every state has the same size and border
// width, so the grid never shifts.
export function SizeGrid({ sizes, needsSize }: { sizes: Size[]; needsSize: boolean }) {
  return (
    <fieldset className="min-w-0 px-4 pt-4 pb-6">
      <legend className="float-left w-full text-base/6 font-semibold">
        {needsSize ? (
          <span role="alert" className="text-[#d30005]">
            Select a size to add to your bag
          </span>
        ) : (
          "Select size"
        )}
      </legend>
      <div data-testid="size-grid" className="clear-both grid grid-cols-3 gap-2 pt-3">
        {sizes.map((size) => (
          <label
            key={size.sku}
            data-testid={size.in_stock ? "size-button" : "size-button-sold-out"}
            className="relative flex h-14 scroll-mb-20 cursor-pointer touch-manipulation flex-col items-center justify-center rounded-md border border-line bg-white text-center select-none has-checked:border-black has-checked:bg-volt has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-black has-disabled:cursor-not-allowed has-disabled:border-soldout-line has-disabled:bg-soldout has-disabled:text-soldout-text"
          >
            <input
              type="radio"
              name="size"
              value={size.sku}
              disabled={!size.in_stock}
              className="absolute inset-0 size-full scroll-mb-20 cursor-[inherit] appearance-none opacity-0"
            />
            <span
              className={`text-sm/5 font-semibold whitespace-nowrap tabular-nums max-[359px]:text-xs/5 ${size.in_stock ? "" : "line-through"}`}
            >
              {size.size_label}
            </span>
            {size.stock_status === "low_stock" && (
              <span className="text-[11px]/4 whitespace-nowrap">Only {size.stock_quantity} left</span>
            )}
            {!size.in_stock && <span className="text-[11px]/4 whitespace-nowrap">Sold out</span>}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
