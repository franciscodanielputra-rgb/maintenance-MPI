import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        mpi: {
          red: "#C41E2A",
          "red-dark": "#8F1420",
          "red-bright": "#E23B3B",
          charcoal: "#1B1C1E",
          "charcoal-light": "#26282B",
          panel: "#2D2F33",
          steel: "#3A3D42",
          line: "#43464C",
          amber: "#E8A33D",
          green: "#3FA34D",
          ash: "#9A9CA3",
          paper: "#F2F1ED",
        },
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
        mono: ["var(--font-mono)"],
      },
      backgroundImage: {
        "hazard-stripe":
          "repeating-linear-gradient(135deg, #E8A33D 0px, #E8A33D 14px, #1B1C1E 14px, #1B1C1E 28px)",
        "brushed-steel":
          "linear-gradient(180deg, #34363A 0%, #2A2C2F 50%, #232528 100%)",
      },
      boxShadow: {
        led: "0 0 8px 2px currentColor",
        panel: "inset 0 1px 0 rgba(255,255,255,0.04), 0 1px 3px rgba(0,0,0,0.4)",
      },
    },
  },
  plugins: [],
};
export default config;
