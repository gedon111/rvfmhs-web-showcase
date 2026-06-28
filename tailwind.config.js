export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary:      '#1A6B3C',
        'primary-dk': '#0F4A28',
        surface:      '#F4F7F2',
        accent:       '#D4A827',
        dark:         '#0F1F16',
        muted:        '#6B7F72',
      },
      fontFamily: {
        display: ['Cinzel', 'serif'],
        body:    ['Lora', 'serif'],
      },
    },
  },
  plugins: [],
}
