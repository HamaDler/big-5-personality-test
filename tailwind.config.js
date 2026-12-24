/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    // Radii are part of the brand, so the default scale is replaced.
    borderRadius: {
      none: '0',
      xs: '2px',
      sm: '12px',
      input: '14px',
      md: '24px',
      lg: '44px',
      xl: '72px',
      full: '9999px',
    },
    extend: {
      colors: {
        // The only action colour: buttons, links, active states, one band.
        primary: {
          DEFAULT: '#1868db',
          soft: '#e9f2fe',
          light: '#4d8ced',
        },
        lavender: '#f8eefe',
        canvas: { DEFAULT: '#ffffff', soft: '#f0f1f2' },
        charcoal: { DEFAULT: '#1f1f21', overlay: '#2b2c2f' },
        ink: '#292a2e',
        // Secondary text. The guideline's #7d818a is 3.9:1 on white, below the
        // 4.5:1 needed for small text, so this is a darker step of that grey.
        muted: '#626570',
        // Disabled and decorative only.
        faint: '#8c8f97',
        hairline: '#e4e2e7',
        // Trait colours: charts and trait markers only, never actions. Checked
        // together for colour blindness and 3:1 contrast on white.
        openness: { DEFAULT: '#964ac0', light: '#f8eefe' },
        conscientiousness: { DEFAULT: '#17734a', light: '#e6f4ec' },
        extraversion: { DEFAULT: '#c97b00', light: '#fdf1dd' },
        agreeableness: { DEFAULT: '#0f8aa3', light: '#e2f3f6' },
        neuroticism: { DEFAULT: '#d1477a', light: '#fdebf2' },
      },
      fontFamily: {
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      fontSize: {
        'display-xl': ['90px', { lineHeight: '1', fontWeight: '700' }],
        'display-lg': ['70px', { lineHeight: '1.03', fontWeight: '700' }],
        'display-md': ['48px', { lineHeight: '1.14', fontWeight: '700' }],
        'heading-lg': ['35px', { lineHeight: '1.27', fontWeight: '700' }],
        'heading-md': ['27px', { lineHeight: '1.33', fontWeight: '700' }],
        title: ['28px', { lineHeight: '1.52' }],
        subtitle: ['24px', { lineHeight: '1.5' }],
        lead: ['19px', { lineHeight: '1.65' }],
        'body-lg': ['18px', { lineHeight: '1.5' }],
        body: ['16px', { lineHeight: '1.5' }],
        'body-sm': ['15px', { lineHeight: '1.5' }],
        caption: ['13px', { lineHeight: '1.5', fontWeight: '600' }],
        eyebrow: ['13px', { lineHeight: '1.45', fontWeight: '700' }],
      },
      boxShadow: {
        pill: '0 4px 6.4px rgba(0,0,0,0.03), 0 0 0 1px #e4e2e7',
        float:
          '0 2px 6px rgba(0,0,0,0.04), 0 5px 18px rgba(0,0,0,0.06), 0 24px 83px rgba(0,0,0,0.1)',
        focus: '0 0 0 4.56px rgba(24,104,219,0.35)',
      },
      maxWidth: { content: '1200px', reading: '720px' },
      keyframes: {
        rise: {
          from: { opacity: '0', transform: 'translateY(12px)' },
          to: { opacity: '1', transform: 'none' },
        },
      },
      animation: { rise: 'rise 0.35s ease-out both' },
    },
  },
  plugins: [],
};
