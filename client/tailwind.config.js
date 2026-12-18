// Design tokens taken from the CollabSandbox reference design.
// Light/dark values live in CSS variables (see src/index.css).
const v = (name) => `rgb(var(--${name}) / <alpha-value>)`;

export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        surface: v('surface'),
        'surface-container': v('container'),
        'surface-high': v('high'),
        on: v('on'),
        muted: v('muted'),
        outline: v('outline'),
        primary: v('primary'),
        'on-primary': v('on-primary'),
        'primary-container': v('primary-container'),
        'on-primary-container': v('on-primary-container'),
        indigo: '#6366F1',
        success: '#22C55E',
        'success-container': '#003915',
        'on-success-container': '#6BFF8F',
        warning: '#F59E0B',
        'warning-container': '#472A00',
        'on-warning-container': '#FFDDB8',
        error: '#EF4444',
        'error-container': '#68000A',
        'on-error-container': '#FFDAD7',
      },
      borderRadius: { sm: '6px', DEFAULT: '8px', lg: '8px', xl: '12px' },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
        code: ['"JetBrains Mono"', 'monospace'],
      },
      fontSize: {
        'display-lg': ['48px', { lineHeight: '54px', letterSpacing: '-1.2px', fontWeight: '700' }],
        'display-sm': ['32px', { lineHeight: '38px', letterSpacing: '-0.6px', fontWeight: '700' }],
        'headline-lg': ['28px', { lineHeight: '34px', letterSpacing: '-0.5px', fontWeight: '600' }],
        'headline-md': ['20px', { lineHeight: '28px', letterSpacing: '-0.3px', fontWeight: '600' }],
        'title-md': ['16px', { lineHeight: '24px', letterSpacing: '-0.1px', fontWeight: '600' }],
        'body-md': ['14px', { lineHeight: '22px', fontWeight: '400' }],
        'body-sm': ['13px', { lineHeight: '18px', fontWeight: '400' }],
        'label-lg': ['13px', { lineHeight: '18px', fontWeight: '500' }],
        'label-sm': ['11px', { lineHeight: '16px', letterSpacing: '0.2px', fontWeight: '500' }],
        'code-sm': ['12px', { lineHeight: '18px', fontWeight: '400' }],
      },
    },
  },
  plugins: [],
};
