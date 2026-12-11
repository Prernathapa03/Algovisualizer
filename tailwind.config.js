/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#0B1220",
        panel: "#111C33",
        panel2: "#1A2847",
        border: "#2A3A5C",
        muted: "#8FA0BD",
        indigo: "#6366F1",
        violet: "#8B5CF6",
        amber: "#F59E0B",
        red: "#EF4444",
        green: "#22C55E",
        cyan: "#38BDF8",
      },
      fontFamily: {
        mono: ["Menlo", "Consolas", "monospace"],
      },
    },
  },
  plugins: [],
};