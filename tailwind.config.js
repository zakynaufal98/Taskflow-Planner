/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', '-apple-system', 'BlinkMacSystemFont', '"Segoe UI"', 'sans-serif']
      },
      colors: {
        primary: '#5E6AD2',
        primaryHover: '#828FFF',
        primaryFocus: '#5E69D1',
        appBg: '#010102',
        cardBg: '#0F1011',
        surface2: '#141516',
        surface3: '#18191A',
        surface4: '#191A1B',
        line: '#23252A',
        lineStrong: '#34343A',
        lineTertiary: '#3E3E44',
        textPrimary: '#F7F8F8',
        textMuted: '#D0D6E0',
        textSecondary: '#8A8F98',
        textTertiary: '#62666D',
        success: '#27A644',
        warning: '#D6A94D',
        danger: '#E25563',
        info: '#7A7FAD',
        gold: '#D8B95F'
      },
      letterSpacing: {
        'display-xl': '0',
        'display-lg': '0',
        'display-md': '0',
        'headline': '0',
        'card-title': '0',
        'eyebrow': '0'
      },
      boxShadow: {
        soft: '0 18px 50px rgba(0, 0, 0, 0.35)'
      }
    }
  },
  plugins: []
};
