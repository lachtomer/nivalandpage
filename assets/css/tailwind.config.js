const path = require('path');

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    path.join(__dirname, '../../index.html'),
    path.join(__dirname, '../js/main.js'),
  ],
  theme: {
    extend: {
      colors: {
        'surface-variant': '#f7daf4',
        'on-secondary-fixed-variant': '#70343e',
        'surface-tint': '#7c5454',
        'secondary-container': '#feaab6',
        'surface-container': '#ffe7fb',
        'surface-container-low': '#ffeffb',
        'primary-container': '#d4a3a3',
        'on-surface': '#271528',
        'secondary-fixed-dim': '#ffb2bc',
        'on-secondary': '#ffffff',
        'outline-variant': '#d4c2c2',
        surface: '#fff7fa',
        primary: '#7c5454',
        'on-background': '#271528',
        'on-primary': '#ffffff',
        'on-surface-variant': '#504444',
        secondary: '#8c4b55',
        'surface-container-highest': '#f7daf4',
        'surface-container-high': '#fddffa',
        'inverse-surface': '#3d2a3e',
      },
      borderRadius: {
        DEFAULT: '8px',
        lg: '16px',
        xl: '24px',
        full: '9999px',
      },
      spacing: {
        'margin-desktop': '64px',
        'margin-mobile': '20px',
        'container-max': '1200px',
        'section-gap': '80px',
      },
      fontFamily: {
        display: ['Hanken Grotesk', 'sans-serif'],
        body: ['Manrope', 'sans-serif'],
        brand: ['Gveret Levin', 'cursive'],
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/container-queries'),
  ],
};
