/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,jsx,ts,tsx}',
    './components/**/*.{js,jsx,ts,tsx}',
    './lib/**/*.{js,jsx,ts,tsx}'
  ],
  theme: {
    extend: {
      colors: {
        neonGreen: '#00FF66',
        electricBlue: '#00E5FF',
        intensePurple: '#9D4EDD',
        charcoal: '#08080C',
        navy: '#0D0E15'
      },
      boxShadow: {
        glow: '0 0 25px rgba(0,229,255,0.16)',
        purpleGlow: '0 0 30px rgba(157,78,221,0.18)',
        panel: '0 30px 90px rgba(0,0,0,0.32)'
      },
      fontFamily: {
        display: ["'Space Grotesk'", "'Orbitron'", 'sans-serif'],
        body: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif']
      }
    }
  },
  plugins: []
}
