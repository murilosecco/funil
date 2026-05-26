/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "-apple-system", "BlinkMacSystemFont", "system-ui", "sans-serif"],
      },
      colors: {
        respire: {
          bg: "#0A0A0A",
          surface: "#141414",
          surface2: "#1C1C1C",
          surface3: "#252525",
          text: "#F0F0EA",
          muted: "#666662",
          accent: "#7BF9DF",
        },
      },
    },
  },
  plugins: [],
};
