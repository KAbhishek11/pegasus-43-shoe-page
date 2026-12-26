import type { NextConfig } from "next";

const config: NextConfig = {
  images: {
    // AVIF at quality 70 keeps the main photo inside photo-budget.json.
    formats: ["image/avif", "image/webp"],
    qualities: [70],
  },
};

export default config;
