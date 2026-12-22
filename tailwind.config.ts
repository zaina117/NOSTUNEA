import type { Config } from 'tailwindcss';
const config: Config = { content: ['./app/**/*.{js,ts,jsx,tsx,mdx}'], theme: { extend: { colors: { ink:'#20372f', forest:'#29483d', sage:'#a8b7a0', cream:'#f5f0e7', rose:'#d7a6a3', paper:'#fffdf8' }, fontFamily: { display:['Georgia','serif'] } } }, plugins: [] };
export default config;
