import type { Config } from "tailwindcss";
// Importação moderna para evitar o erro do require()
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
  darkMode: "class", // Corrigido: apenas string, sem colchetes []
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        // Paleta personalizada do Gym PWA
        background: "#F7F4F9", // Fundo principal
        foreground: "#010100", // Textos e elementos escuros
        primary: {
          DEFAULT: "#E0E330", // Amarelo Destaque (ações importantes, botões e progresso)
          foreground: "#010100",
        },
        secondary: {
          DEFAULT: "#652F8D", // Roxo Identidade (detalhes, gráficos e elementos ativos)
          foreground: "#FFFFFF",
        },
        card: {
          DEFAULT: "#FFFFFF",
          foreground: "#010100",
        },
      },
      borderRadius: {
        lg: "1rem",
        md: "0.75rem",
        sm: "0.5rem",
      },
    },
  },
  plugins: [tailwindcssAnimate], // Corrigido: usando a variável importada
};

export default config;