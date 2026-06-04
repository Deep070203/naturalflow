/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./src/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
      },
    },
  },
  safelist: [
    // Node colors for dynamic classes
    'border-blue-500',
    'border-green-500', 
    'border-purple-500',
    'border-red-500',
    'border-yellow-500',
    'border-gray-500',
    'bg-blue-500',
    'bg-green-500',
    'bg-purple-500', 
    'bg-red-500',
    'bg-yellow-500',
    'bg-gray-500',
    'bg-blue-50',
    'bg-green-50',
    'bg-purple-50',
    'bg-red-50', 
    'bg-yellow-50',
    'bg-gray-50',
    'hover:bg-blue-50',
    'hover:bg-green-50',
    'hover:bg-purple-50',
    'hover:bg-red-50',
    'hover:bg-yellow-50',
    'hover:bg-gray-50',
  ],
  plugins: [],
}
