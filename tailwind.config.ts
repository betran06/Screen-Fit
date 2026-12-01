import type { Config } from 'tailwindcss'
export default { content: ['./index.html', './src/**/*.{ts,tsx}'], theme: { extend: { colors: { ink: '#14221e', mint: '#b9f06b', paper: '#f5f3ec' } } }, plugins: [] } satisfies Config
