import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        rpg: {
          dark: "#1e1b2e",
          card: "#2b2640",
          accent: "#ff7b90",
          gold: "#f5a623",
          green: "#48bb78",
          blue: "#4299e1",
          purple: "#9f7aea",
        },
      },
    },
  },
  plugins: [],
};
export default config;
