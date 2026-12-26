const ICONS = [
  ["Search", "M10.5 5.75a6.75 6.75 0 1 0 0 13.5 6.75 6.75 0 0 0 0-13.5ZM15.5 17l5 5"],
  [
    "Sign in",
    "M3.75 21v-3a3.75 3.75 0 0 1 3.75-3.75h9A3.75 3.75 0 0 1 20.25 18v3M12 3.75a3.75 3.75 0 1 0 0 7.5 3.75 3.75 0 0 0 0-7.5Z",
  ],
  [
    "Bag",
    "M8.25 8.25V6a2.25 2.25 0 0 1 2.25-2.25h3a2.25 2.25 0 1 1 0 4.5H3.75v8.25a3.75 3.75 0 0 0 3.75 3.75h9a3.75 3.75 0 0 0 3.75-3.75V8.25H17.5",
  ],
  ["Menu", "M21 5.25H3M21 12H3m18 6.75H3"],
];

// Laid out like the phone header on nike.com: 60px tall, logo left, icons right.
// TODO: the icons have nowhere to go yet, so tapping them does nothing.
export function SiteHeader() {
  return (
    <header className="mx-auto flex h-[60px] max-w-[375px] items-center justify-between bg-white pr-2 pl-4 text-[#111]">
      <svg
        viewBox="3 8.7 18 6.3"
        role="img"
        aria-label="Nike"
        className="h-[21px] w-[60px] fill-current"
      >
        <path d="M21 8.719L7.836 14.303C6.74 14.768 5.818 15 5.075 15c-.836 0-1.445-.295-1.819-.884-.485-.76-.273-1.982.559-3.272.494-.754 1.122-1.446 1.734-2.108-.144.234-1.415 2.349-.025 3.345.275.2.666.298 1.147.298.386 0 .829-.063 1.316-.19L21 8.719z" />
      </svg>
      <div className="flex">
        {ICONS.map(([name, path]) => (
          <button
            key={name}
            type="button"
            aria-label={name}
            className="flex size-11 items-center justify-center rounded-full focus-visible:outline-3 focus-visible:outline-black active:bg-neutral-200"
          >
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="size-6 fill-none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <path d={path} />
            </svg>
          </button>
        ))}
      </div>
    </header>
  );
}
