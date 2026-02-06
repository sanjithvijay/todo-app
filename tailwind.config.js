/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        // Priority colors
        priority: {
          low: { bg: "#DCFCE7", text: "#166534", border: "#BBF7D0" },
          medium: { bg: "#FEF9C3", text: "#854D0E", border: "#FDE68A" },
          high: { bg: "#FEE2E2", text: "#991B1B", border: "#FECACA" },
        },
      },
    },
  },
  plugins: [],
};
