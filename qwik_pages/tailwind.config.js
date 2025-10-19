/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: 'oklch(0.98 0.002 50)',
        foreground: 'oklch(0.1 0.005 48)',
        card: 'oklch(1 0 0)',
        'card-foreground': 'oklch(0.1 0.005 48)',
        popover: 'oklch(1 0 0)',
        'popover-foreground': 'oklch(0.15 0.005 48)',
        primary: 'oklch(47.16% 0.073 211.70)',
        'primary-foreground': 'oklch(0.95 0.005 160)',
        secondary: 'oklch(0.92 0.008 160)',
        'secondary-foreground': 'oklch(0.1 0.01 160)',
        muted: 'oklch(0.95 0.002 50)',
        'muted-foreground': 'oklch(0.4 0.01 52)',
        accent: 'oklch(0.85 0.02 155)',
        'accent-foreground': 'oklch(0.18 0.01 155)',
        destructive: 'oklch(0.6 0.18 25)',
        'destructive-foreground': 'oklch(0.95 0.01 25)',
        border: 'oklch(0.85 0.003 49)',
        input: 'oklch(0.98 0.002 49)',
        ring: 'oklch(0.4 0.03 160)',
      },
      borderRadius: {
        sm: 'calc(var(--radius) - 4px)',
        md: 'calc(var(--radius) - 2px)',
        lg: 'var(--radius)',
        xl: 'calc(var(--radius) + 4px)',
      },
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'Helvetica Neue', 'Arial', 'Noto Sans', 'sans-serif']
      }
    },
  },
  plugins: [],
}