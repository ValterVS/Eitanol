import nextConfig from "eslint-config-next/core-web-vitals";

// eslint-config-next (a partir da v15) ja exporta Flat Config nativo -
// um array de Linter.Config prontos para o ESLint 9. Nao usamos mais o
// FlatCompat (ponte para o formato antigo .eslintrc): ele tentava tratar
// esse array como config legada, falhava na validacao e, ao formatar o
// erro, travava com "Converting circular structure to JSON" por causa
// de uma referencia circular no proprio objeto do plugin eslint-plugin-react
// (usada para o suporte nativo a Flat Config dele).
//
// "eslint-config-next/core-web-vitals" ja inclui as regras base do Next.js,
// o suporte a TypeScript (equivalente ao antigo "next/typescript") e as
// regras de Core Web Vitals, então não precisamos combinar múltiplos presets.
const eslintConfig = [...nextConfig];

export default eslintConfig;
