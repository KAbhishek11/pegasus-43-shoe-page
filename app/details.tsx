type Shoe = { style_code: string; launch_date: string };

// PRELIMINARY: from third-party listings, not from Nike. Confirm before launch.
const PRELIMINARY_SPECS = [
  ["Midsole", "ReactX foam"],
  ["Cushioning", "Full-length Air Zoom unit"],
  ["Heel-to-toe drop", "10 mm"],
];

// SAMPLES: written to fill the layout, not by customers. Replace with real
// reviews before launch, and remove the "Sample reviews" note with them.
const SAMPLE_REVIEWS = [
  {
    title: "Comfortable from the first run",
    rating: 5,
    body: "Soft under the heel without feeling slow. I use them for easy miles and the odd faster day.",
  },
  {
    title: "A good daily trainer",
    rating: 4,
    body: "Steady on roads and light paths. The laces are a little long, but they stay tied.",
  },
  {
    title: "Roomy enough for long runs",
    rating: 4,
    body: "My usual size fits well, with space at the toes when my feet swell on longer runs.",
  },
];

function Rows({ rows }: { rows: string[][] }) {
  return (
    <dl className="mt-2 divide-y divide-soldout-line">
      {rows.map(([name, value]) => (
        <div key={name} className="flex justify-between gap-4 py-3 text-sm/5">
          <dt className="text-neutral-600">{name}</dt>
          <dd className="text-right font-medium">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ProductDetails({ shoe }: { shoe: Shoe }) {
  const launch = new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "UTC" }).format(
    new Date(shoe.launch_date),
  );

  return (
    <section className="px-4 py-6">
      <h2 className="text-xl/7 font-bold">Product details</h2>
      <p className="mt-3 text-base/6 text-neutral-700">
        The Pegasus is Nike&rsquo;s everyday road running shoe, made for easy runs, long runs and
        the miles in between.
      </p>
      <Rows
        rows={[
          ["Best for", "Road running"],
          ["Style", shoe.style_code],
          ["Launch date", launch],
        ]}
      />
      <h3 className="mt-6 text-base/6 font-semibold">Preliminary specs</h3>
      <p className="mt-1 text-sm/5 text-neutral-600">Not yet confirmed by Nike.</p>
      <Rows rows={PRELIMINARY_SPECS} />
    </section>
  );
}

export function Reviews() {
  return (
    <section className="px-4 py-6">
      <h2 className="text-xl/7 font-bold">Reviews</h2>
      <p className="mt-3 rounded-md bg-soldout px-3 py-2 text-sm/5 text-neutral-700">
        Sample reviews. Customer reviews will appear here.
      </p>
      <ul className="mt-2 divide-y divide-soldout-line">
        {SAMPLE_REVIEWS.map((review) => (
          <li key={review.title} className="py-4">
            <p role="img" aria-label={`${review.rating} out of 5 stars`} className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <svg
                  key={star}
                  viewBox="0 0 20 20"
                  aria-hidden="true"
                  className={`size-4 ${star <= review.rating ? "fill-black" : "fill-neutral-300"}`}
                >
                  <path d="m10 1.5 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9L1.5 7.7l5.9-.8Z" />
                </svg>
              ))}
            </p>
            <h3 className="mt-2 text-base/6 font-semibold">{review.title}</h3>
            <p className="mt-1 text-base/6 text-neutral-700">{review.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
