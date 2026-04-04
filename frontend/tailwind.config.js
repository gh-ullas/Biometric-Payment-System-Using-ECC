/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Manrope", "ui-sans-serif", "system-ui", "sans-serif"],
      },
      colors: {
        brand: {
          50: "#f5fbff",
          100: "#e0f3ff",
          200: "#b9e6ff",
          300: "#7fd3ff",
          400: "#3db7ff",
          500: "#1595f6",
          600: "#0b76d4",
          700: "#0d5faa",
          800: "#124f8b",
          900: "#164373",
        },
        accent: {
          500: "#19c7a5",
          600: "#0fa386",
        },
      },
      boxShadow: {
        glow: "0 20px 60px rgba(21, 149, 246, 0.18)",
      },
      backgroundImage: {
        mesh:
          "radial-gradient(circle at top left, rgba(21,149,246,0.28), transparent 30%), radial-gradient(circle at top right, rgba(25,199,165,0.22), transparent 24%), linear-gradient(135deg, rgba(15,23,42,0.94), rgba(2,8,23,0.98))",
      },
    },
  },
  plugins: [],
};
