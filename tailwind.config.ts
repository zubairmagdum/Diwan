import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        forest: { DEFAULT: "#1A3A2E", mid: "#2B5C47" },
        cream: { DEFAULT: "#F5F0E8", dark: "#EDE7D9" },
        gold: { DEFAULT: "#9C7A3C", light: "#C4A265" },
        "near-black": "#0E1A13",
        "ink-soft": "#4A4740",
        mist: "#7A9E90",
      },
      fontFamily: {
        display: ["Cormorant Garamond", "Georgia", "serif"],
        body: ["Jost", "Gill Sans", "Futura", "system-ui", "sans-serif"],
      },
      borderRadius: {
        brand: "2px",
      },
    },
  },
  plugins: [],
};
export default config;
