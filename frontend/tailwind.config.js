/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{html,ts}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        // AFAQ Brand: Teal (Mediterranean sea) + Amber (Tunisian sunrise)
        primary: {
          50: "#f0fdfa",
          100: "#ccfbf1",
          200: "#99f6e4",
          300: "#5eead4",
          400: "#2dd4bf",
          500: "#14b8a6",
          600: "#0d9488",
          700: "#0f766e",
          800: "#115e59",
          900: "#134e4a",
          950: "#042f2e",
        },
        accent: {
          50: "#fffbeb",
          100: "#fef3c7",
          200: "#fde68a",
          300: "#fcd34d",
          400: "#fbbf24",
          500: "#f59e0b",
          600: "#d97706",
          700: "#b45309",
          800: "#92400e",
          900: "#78350f",
        },
        secondary: {
          50: "#f5f3ff",
          100: "#ede9fe",
          200: "#ddd6fe",
          300: "#c4b5fd",
          400: "#a78bfa",
          500: "#8b5cf6",
          600: "#7c3aed",
          700: "#6d28d9",
          800: "#5b21b6",
          900: "#4c1d95",
        },
        success: "#059669",
        warning: "#d97706",
        danger: "#dc2626",
        horizon: {
          dawn: "#fef3c7",
          sunrise: "#f59e0b",
          sea: "#0d9488",
          deep: "#134e4a",
        },
      },
      fontFamily: {
        sans: ["Tajawal", "Inter", "system-ui", "sans-serif"],
        heading: ["Cairo", "Inter", "sans-serif"],
      },
      backgroundImage: {
        "afaq-gradient": "linear-gradient(135deg, #134e4a 0%, #0d9488 50%, #f59e0b 100%)",
        "afaq-hero": "linear-gradient(to bottom right, #042f2e 0%, #0f766e 60%, #d97706 100%)",
        "afaq-sunrise": "linear-gradient(to top, #0d9488 0%, #fbbf24 50%, #fffbeb 100%)",
      },
      spacing: {
        18: "4.5rem",
        88: "22rem",
        112: "28rem",
        128: "32rem",
      },
    },
  },
  plugins: [],
};
