export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        primary: "#2E7D32",
        secondary: "#66BB6A",
        accent: "#8BC34A",
        ink: "#1f2937"
      },
      boxShadow: {
        soft: "0 18px 60px rgba(15, 23, 42, 0.12)"
      },
      fontFamily: {
        sans: ["Inter", "Tajawal", "system-ui", "sans-serif"]
      }
    }
  },
  plugins: []
};
