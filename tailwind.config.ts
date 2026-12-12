import type { Config } from "tailwindcss";

export default {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Core design system tokens for MedFlow HMS
        brand: {
          DEFAULT: "#0F766E",
          hover: "#115E59",
          light: "#F0FDFA",
          border: "#99F6E4",
        },
        surface: "#F8FAFC",
        ink: "#0F172A",
      },
    },
  },
  plugins: [],
} satisfies Config;
