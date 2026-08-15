export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#241220",
        parchment: "#FBF6EC",
        gold: "#B8923F",
        wine: "#7A1E35",
        charcoal: "#3A3530",
        sage: "#4F7A5B",
      },
      fontFamily: {
        display: ["Fraunces", "serif"],
        sans: ["Inter", "sans-serif"],
        mono: ["IBM Plex Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
