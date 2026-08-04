/** @type {import('tailwindcss').Config} */
// Design world: "Rubylith & Registration" — a pre-press paste-up studio.
// See DESIGN.md for the full direction contract. New work (LandingPage, and
// the editor rebuild in progress) uses the paper/ink/rubylith/reg tokens and
// display/sans/mono fonts below. Do not reintroduce purple/blue gradients,
// glassmorphism, or blurred glow shadows in new work — those belong to the
// discarded world.
//
// LEGACY (kept intentionally): primary/purple/dark colors, inter/poppins
// fonts, glass shadows, and float/glow/slide-up/fade-in animations are still
// used by not-yet-redesigned pages/components (editor, About/Contact/Privacy/
// Terms/Gallery). Remove each legacy token only after its last consumer is
// migrated — do not delete while anything still references it.
export default {
    content: [
      "./index.html",
      "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
      extend: {
        colors: {
          // Warm paper ground + near-black ink — the light-table board.
          paper: {
            DEFAULT: '#F4F0E6',
            50: '#FDFCF9',
            100: '#F8F4EA',
            200: '#F4F0E6',
            300: '#EAE3D2',
            400: '#DDD3B8',
          },
          ink: {
            DEFAULT: '#18130F',
            700: '#3A322B',
            500: '#635646',
            300: '#9C8F7A',
          },
          // Rubylith: the vivid masking-film red. Primary accent, page-scale use.
          // 500 is calibrated for fills (paper-50 text on top passes 4.5:1);
          // 600 is calibrated for text set directly on paper (passes 4.5:1 there too).
          rubylith: {
            50: '#FFE9E2',
            100: '#FFD1C2',
            300: '#FF8A6B',
            400: '#FF5A38',
            500: '#D22C0F',
            600: '#A8220C',
            700: '#7A1808',
          },
          // Registration cyan: the printer's second plate. Sparing, structural use only.
          reg: {
            300: '#8FC3E8',
            500: '#1E6FB8',
            700: '#164F85',
          },

          // --- legacy (see note above) ---
          primary: {
            50: '#f0f9ff',
            100: '#e0f2fe',
            200: '#bae6fd',
            300: '#7dd3fc',
            400: '#38bdf8',
            500: '#0ea5e9',
            600: '#0284c7',
            700: '#0369a1',
            800: '#075985',
            900: '#0c4a6e',
          },
          purple: {
            50: '#faf5ff',
            100: '#f3e8ff',
            200: '#e9d5ff',
            300: '#d8b4fe',
            400: '#c084fc',
            500: '#a855f7',
            600: '#9333ea',
            700: '#7c3aed',
            800: '#6b21a8',
            900: '#581c87',
          },
          dark: {
            50: '#f8fafc',
            100: '#f1f5f9',
            200: '#e2e8f0',
            300: '#cbd5e1',
            400: '#94a3b8',
            500: '#64748b',
            600: '#475569',
            700: '#334155',
            800: '#1e293b',
            900: '#0f172a',
          },
        },
        fontFamily: {
          // Display serif with print/editorial character — headlines only.
          display: ['"Fraunces Variable"', 'Fraunces', 'Georgia', 'serif'],
          // Workhorse UI sans with a technical edge.
          sans: ['Archivo', 'system-ui', 'sans-serif'],
          // Registration tags, plate labels, measurements.
          mono: ['"Space Mono"', 'ui-monospace', 'monospace'],
          // legacy
          'inter': ['Inter', 'sans-serif'],
          'poppins': ['Poppins', 'sans-serif'],
        },
        boxShadow: {
          // Hard-edged offset shadows — stacked paper/film, never blurred glass.
          plate: '3px 3px 0 0 #18130F',
          'plate-sm': '2px 2px 0 0 #18130F',
          'plate-lg': '6px 6px 0 0 #18130F',
          'plate-rubylith': '3px 3px 0 0 #F03A19',
          'plate-inset': 'inset 0 0 0 1px #18130F',
          // legacy
          'glass': '0 8px 32px 0 rgba(31, 38, 135, 0.37)',
          'glow': '0 0 20px rgba(168, 85, 247, 0.4)',
          'glow-blue': '0 0 20px rgba(14, 165, 233, 0.4)',
        },
        backgroundImage: {
          // Halftone dot texture as a material fill, not a photo filter.
          halftone: 'radial-gradient(currentColor 1px, transparent 1.5px)',
          // legacy
          'gradient-radial': 'radial-gradient(var(--tw-gradient-stops))',
          'gradient-conic': 'conic-gradient(from 180deg at 50% 50%, var(--tw-gradient-stops))',
          'hero-gradient': 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          'dark-gradient': 'linear-gradient(135deg, #1e293b 0%, #334155 50%, #0f172a 100%)',
          'glass-gradient': 'linear-gradient(135deg, rgba(255, 255, 255, 0.1) 0%, rgba(255, 255, 255, 0.05) 100%)',
        },
        backgroundSize: {
          halftone: '8px 8px',
        },
        backdropBlur: {
          'xs': '2px',
        },
        animation: {
          'peel': 'peel 0.6s cubic-bezier(0.16, 1, 0.3, 1) both',
          'stamp': 'stamp 0.25s cubic-bezier(0.16, 1, 0.3, 1) both',
          'rise': 'rise 0.5s cubic-bezier(0.16, 1, 0.3, 1) both',
          // legacy
          'float': 'float 6s ease-in-out infinite',
          'glow': 'glow 2s ease-in-out infinite alternate',
          'slide-up': 'slideUp 0.5s ease-out',
          'fade-in': 'fadeIn 0.5s ease-out',
        },
        keyframes: {
          peel: {
            '0%': { clipPath: 'inset(0 0 0 0)', transform: 'rotate(0deg)' },
            '100%': { clipPath: 'inset(0 0 0 100%)', transform: 'rotate(-2deg)' },
          },
          // No opacity dip in these two: a browser that throttles/pauses the
          // animation (backgrounded tab during load) must never leave hero
          // content invisible. Motion enhances; it never gates visibility.
          stamp: {
            '0%': { transform: 'scale(0.97)' },
            '100%': { transform: 'scale(1)' },
          },
          rise: {
            '0%': { transform: 'translateY(10px)' },
            '100%': { transform: 'translateY(0)' },
          },
          // legacy
          float: {
            '0%, 100%': { transform: 'translateY(0px)' },
            '50%': { transform: 'translateY(-20px)' },
          },
          glow: {
            '0%': { boxShadow: '0 0 20px rgba(168, 85, 247, 0.4)' },
            '100%': { boxShadow: '0 0 30px rgba(168, 85, 247, 0.8)' },
          },
          slideUp: {
            '0%': { transform: 'translateY(100px)', opacity: '0' },
            '100%': { transform: 'translateY(0)', opacity: '1' },
          },
          fadeIn: {
            '0%': { opacity: '0' },
            '100%': { opacity: '1' },
          },
        },
      },
    },
    plugins: [
      function({ addUtilities }) {
        addUtilities({
          '.crop-mark': {
            position: 'absolute',
            width: '14px',
            height: '14px',
            'border-color': 'currentColor',
          },
          // legacy
          '.scale-102': {
            transform: 'scale(1.02)',
          },
          '.shadow-purple-500\\/25': {
            'box-shadow': '0 25px 50px -12px rgba(168, 85, 247, 0.25)',
          },
          '.shadow-purple-500\\/20': {
            'box-shadow': '0 25px 50px -12px rgba(168, 85, 247, 0.20)',
          },
          '.shadow-purple-500\\/30': {
            'box-shadow': '0 10px 25px -5px rgba(168, 85, 247, 0.30)',
          },
          '.shadow-purple-500\\/40': {
            'box-shadow': '0 10px 25px -5px rgba(168, 85, 247, 0.40)',
          },
          '.shadow-purple-500\\/50': {
            'box-shadow': '0 10px 25px -5px rgba(168, 85, 247, 0.50)',
          },
          '.letter-spacing-wider': {
            'letter-spacing': '0.1em',
          },
          '.antialiased': {
            '-webkit-font-smoothing': 'antialiased',
            '-moz-osx-font-smoothing': 'grayscale',
          },
        })
      }
    ],
  }
