/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{ts,tsx}"
  ],
  theme: {
    extend: {
      colors: {
        goget: {
          red: "#E53935",
          black: "#000000"
        }
      },
      fontFamily: {
        brand: ["Inter", "Poppins", "ui-sans-serif", "system-ui", "sans-serif"]
      }
    },
  },
  plugins: [],
}