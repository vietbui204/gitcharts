import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        canvas: "#f6f8fa",
        ink: "#1f2328",
        muted: "#59636e",
        line: "#d8dee4",
        panel: "#ffffff",
        success: "#1a7f37",
        danger: "#cf222e",
        accent: "#0969da"
      },
      fontFamily: {
        sans: ["var(--font-geist-sans)", "Arial", "sans-serif"],
        mono: ["var(--font-geist-mono)", "Consolas", "monospace"]
      },
      boxShadow: {
        panel: "0 1px 0 rgba(31,35,40,0.04), 0 12px 28px rgba(31,35,40,0.06)"
      }
    }
  },
  plugins: []
};

export default config;

