import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        // Landing page tokens imported from the FIDE marketing site.
        background: "#F7F7F2",
        foreground: "#1A1A1A",
        card: "#FFFFFF",
        primary: {
          DEFAULT: "#0E4D3A",
          foreground: "#F7F7F2",
        },
        secondary: {
          DEFAULT: "#D8F24A",
          foreground: "#0E4D3A",
        },
        muted: {
          DEFAULT: "#ECECE4",
          foreground: "#6B6B6B",
        },
        accent: {
          DEFAULT: "#1C6B5A",
          foreground: "#F7F7F2",
        },
        destructive: {
          DEFAULT: "#C2412D",
          foreground: "#FFFFFF",
        },
        border: "#E4E4DC",
        ring: "#D8F24A",
        cream: {
          DEFAULT: "#F7F7F2",
          dark: "#EFEFE6",
        },
        charcoal: "#1A1A1A",
        "lime-soft": "#EEF9B8",
        // Neutral surface palette
        bg: "#F5F6F8",
        surface: "#FFFFFF",
        ink: {
          DEFAULT: "#10172A",
          muted: "#5B6478",
          subtle: "#9AA3B3",
        },
        line: "#ECEEF2",
        // Forest green hero palette (FinFlow reference)
        forest: {
          DEFAULT: "#0E3D2E",
          50:  "#E7F2EC",
          100: "#C5DFCF",
          200: "#92C0A6",
          300: "#5DA07C",
          400: "#2F7E58",
          500: "#0E3D2E",
          600: "#0B3326",
          700: "#08291E",
          800: "#051F17",
          900: "#03150F",
        },
        // Lime accent
        lime: { DEFAULT: "#D8F24A", 400: "#D4FF00", 500: "#C9F73C", 600: "#A6CC30" },
        // Accents — only used for charts + state, never for chrome
        teal:   { DEFAULT: "#1C6B5A", 400: "#5EEAD4", 500: "#14B8A6", 600: "#0D9488" },
        violet: { 400: "#A78BFA", 500: "#7C3AED", 600: "#6D28D9" },
        amber:  { 400: "#FBBF24", 500: "#F59E0B" },
        rose:   { 400: "#F87171", 500: "#EF4444" },
        positive: "#16A34A",
        negative: "#DC2626",
        // sidebar
        sidebar: {
          bg: "#FFFFFF",
          hover: "#F4F5F8",
          active: "#EEF0F5",
          activeText: "#10172A",
          divider: "#EFF1F4",
        },
      },
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
        landing: ["Plus Jakarta Sans", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(15, 23, 42, 0.04)",
      },
      borderRadius: {
        xl2: "14px",
      },
      fontSize: {
        "2xs": "0.6875rem",   // 11px
      }
    }
  },
  plugins: []
};
export default config;
