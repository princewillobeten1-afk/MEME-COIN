// Allow importing CSS and common asset types in TypeScript files
declare module '*.css'
declare module '*.scss'
declare module '*.sass'
declare module '*.less'
declare module '*.module.css'
declare module '*.module.scss'
declare module '*.png'
declare module '*.jpg'
declare module '*.jpeg'
declare module '*.svg'

// Optionally silence unknown imports
declare module '*?raw'
