import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      colors: {
        obsidian: "#0A0A0B",
        surface: {
          light: "#FFFFFF",
          subtle: "#F7F7F5",
          dark: "#111113",
          darkSubtle: "#18181B",
        },
        accent: {
          DEFAULT: "#0F766E",
          bright: "#10B981",
        },
      },
    },
  },
  plugins: [],
};

export default config;
