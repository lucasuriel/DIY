import type { Config } from "tailwindcss";

/*
 * Tailwind reads the same tokens as app/ui.css, so a utility like bg-surface or
 * text-ink-2 follows the token, including inside the dark Workshop (.ws), where
 * the variables are remapped. Use these names, not raw palette colours.
 */
export default {
  content: ["./app/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "var(--canvas)",
        page: "var(--page)",
        surface: "var(--surface)",
        raised: "var(--raised)",
        line: "var(--line)",
        "line-strong": "var(--line-strong)",
        ink: "var(--text)",
        "ink-2": "var(--text-2)",
        "ink-3": "var(--text-3)",
        neon: "var(--neon)",
        "neon-light": "var(--neon-light)",
        "neon-deep": "var(--neon-deep)",
        "neon-text": "var(--neon-text)",
        "neon-subtle": "var(--neon-subtle)",
        danger: "var(--danger)",
        "ws-0": "var(--ws-0)",
        "ws-1": "var(--ws-1)",
        "ws-surface": "var(--ws-surface)",
        "ws-surface-2": "var(--ws-surface-2)",
        "ws-text": "var(--ws-text)",
        "ws-text-2": "var(--ws-text-2)",
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        mono: ["var(--font-mono)"],
        serif: ["var(--font-serif)"],
      },
      borderRadius: {
        chip: "12px",
        input: "14px",
        card: "20px",
        sheet: "24px",
        frame: "28px",
      },
      boxShadow: {
        soft: "var(--shadow)",
        lift: "var(--shadow-lift)",
      },
      fontSize: {
        label: ["12px", { lineHeight: "1.4" }],
      },
    },
  },
  plugins: [],
} satisfies Config;
