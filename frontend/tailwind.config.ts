import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        // Brand & Accent
        primary: '#181d26',
        'primary-active': '#0d1218',

        // Surface
        canvas: '#ffffff',
        'surface-soft': '#f8fafc',
        'surface-strong': '#e0e2e6',
        'surface-dark': '#181d26',
        'surface-dark-elevated': '#1d1f25',
        hairline: '#dddddd',

        // Text
        ink: '#181d26',
        body: '#333840',
        muted: '#41454d',
        'border-strong': '#9297a0',
        'on-primary': '#ffffff',
        'on-dark': '#ffffff',

        // Signature Card Surfaces
        'signature-coral': '#aa2d00',
        'signature-forest': '#0a2e0e',
        'signature-cream': '#f5e9d4',
        'signature-peach': '#fcab79',
        'signature-mint': '#a8d8c4',
        'signature-yellow': '#f4d35e',
        'signature-mustard': '#d9a441',

        // Semantic
        link: '#1b61c9',
        'link-active': '#1a3866',
        info: '#254fad',
        'info-border': '#458fff',
        success: '#006400',
        'success-border': '#39bf45',
      },
      fontFamily: {
        display: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
        body: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      fontSize: {
        'display-xl': ['48px', { lineHeight: '1.1', letterSpacing: '0' }],
        'display-lg': ['40px', { lineHeight: '1.2', letterSpacing: '0' }],
        'display-md': ['32px', { lineHeight: '1.2', letterSpacing: '0' }],
        'title-lg': ['24px', { lineHeight: '1.35', letterSpacing: '0.12px' }],
        'title-md': ['20px', { lineHeight: '1.5', letterSpacing: '0' }],
        'title-sm': ['18px', { lineHeight: '1.4', letterSpacing: '0' }],
        'label-md': ['16px', { lineHeight: '1.4', letterSpacing: '0' }],
        'button': ['16px', { lineHeight: '1.4', letterSpacing: '0' }],
        'body-md': ['14px', { lineHeight: '1.25', letterSpacing: '0' }],
        'caption': ['14px', { lineHeight: '1.35', letterSpacing: '0.16px' }],
      },
      fontWeight: {
        '400': '400',
        '500': '500',
        '475': '475',
        '575': '575',
      },
      spacing: {
        'xxs': '4px',
        'xs': '8px',
        'sm': '12px',
        'md': '16px',
        'lg': '24px',
        'xl': '32px',
        'xxl': '48px',
        'section': '96px',
      },
      borderRadius: {
        'xs': '2px',
        'sm': '6px',
        'DEFAULT': '10px',
        'md': '10px',
        'lg': '12px',
        'pill': '9999px',
        'full': '9999px',
      },
      boxShadow: {
        'button-rest': '0 1px 2px rgba(27, 97, 201, 0.08)',
        'button-focus': '0 0 0 2px rgba(69, 143, 255, 0.4)',
      },
      keyframes: {
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(20px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
      animation: {
        slideUp: 'slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) both',
      },
    },
  },
  plugins: [],
};

export default config;
