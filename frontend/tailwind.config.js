/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#2563EB',
          secondary: '#7C3AED',
          accent: '#06B6D4',
          success: '#22C55E',
          warning: '#F59E0B',
          danger: '#EF4444',
          bgLight: '#F8FAFC',
          bgDark: '#0F172A',
          cardLight: '#FFFFFF',
          cardDark: '#1E293B',
          borderLight: '#E2E8F0',
          borderDark: '#334155',
          textMainLight: '#0F172A',
          textMainDark: '#F8FAFC',
          textMutedLight: '#64748B',
          textMutedDark: '#CBD5E1',
        }
      },
      fontFamily: {
        poppins: ['Poppins', 'sans-serif'],
        inter: ['Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
      },
      boxShadow: {
        'soft': '0 4px 20px -2px rgba(0, 0, 0, 0.05)',
        'glass': '0 8px 32px 0 rgba(0, 0, 0, 0.37)',
        'glow': '0 0 20px rgba(37, 99, 235, 0.5)',
      },
      borderRadius: {
        'card': '18px',
        'btn': '14px',
        'dialog': '24px',
      },
      backgroundImage: {
        'ai-gradient': 'linear-gradient(135deg, #2563EB 0%, #7C3AED 50%, #06B6D4 100%)',
        'glass-gradient': 'linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.0) 100%)',
      },
    },
  },
  plugins: [],
}
