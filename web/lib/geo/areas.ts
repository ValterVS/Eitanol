/**
 * Areas para selecao manual da busca: capitais brasileiras, pelo centro
 * aproximado do municipio. Nao sao postos nem enderecos - apenas pontos de
 * partida para a busca quando a localizacao do navegador nao e usada.
 */
export interface SearchArea {
  id: string;
  label: string;
  latitude: number;
  longitude: number;
}

export const CAPITAL_AREAS: readonly SearchArea[] = [
  { id: "sp-sao-paulo", label: "São Paulo · SP", latitude: -23.5505, longitude: -46.6333 },
  { id: "rj-rio-de-janeiro", label: "Rio de Janeiro · RJ", latitude: -22.9068, longitude: -43.1729 },
  { id: "mg-belo-horizonte", label: "Belo Horizonte · MG", latitude: -19.9167, longitude: -43.9345 },
  { id: "df-brasilia", label: "Brasília · DF", latitude: -15.7939, longitude: -47.8828 },
  { id: "ba-salvador", label: "Salvador · BA", latitude: -12.9714, longitude: -38.5014 },
  { id: "ce-fortaleza", label: "Fortaleza · CE", latitude: -3.7319, longitude: -38.5267 },
  { id: "pe-recife", label: "Recife · PE", latitude: -8.0476, longitude: -34.877 },
  { id: "pr-curitiba", label: "Curitiba · PR", latitude: -25.4284, longitude: -49.2733 },
  { id: "rs-porto-alegre", label: "Porto Alegre · RS", latitude: -30.0346, longitude: -51.2177 },
  { id: "am-manaus", label: "Manaus · AM", latitude: -3.119, longitude: -60.0217 },
  { id: "pa-belem", label: "Belém · PA", latitude: -1.4558, longitude: -48.4902 },
  { id: "go-goiania", label: "Goiânia · GO", latitude: -16.6869, longitude: -49.2648 },
  { id: "sc-florianopolis", label: "Florianópolis · SC", latitude: -27.5954, longitude: -48.548 },
  { id: "es-vitoria", label: "Vitória · ES", latitude: -20.3155, longitude: -40.3128 },
  { id: "ma-sao-luis", label: "São Luís · MA", latitude: -2.5297, longitude: -44.3028 },
  { id: "rn-natal", label: "Natal · RN", latitude: -5.7945, longitude: -35.211 },
  { id: "pb-joao-pessoa", label: "João Pessoa · PB", latitude: -7.1195, longitude: -34.845 },
  { id: "al-maceio", label: "Maceió · AL", latitude: -9.6658, longitude: -35.7353 },
  { id: "se-aracaju", label: "Aracaju · SE", latitude: -10.9472, longitude: -37.0731 },
  { id: "pi-teresina", label: "Teresina · PI", latitude: -5.0892, longitude: -42.8019 },
  { id: "mt-cuiaba", label: "Cuiabá · MT", latitude: -15.6014, longitude: -56.0979 },
  { id: "ms-campo-grande", label: "Campo Grande · MS", latitude: -20.4697, longitude: -54.6201 },
  { id: "to-palmas", label: "Palmas · TO", latitude: -10.2491, longitude: -48.3243 },
  { id: "ro-porto-velho", label: "Porto Velho · RO", latitude: -8.7612, longitude: -63.9004 },
  { id: "ac-rio-branco", label: "Rio Branco · AC", latitude: -9.9747, longitude: -67.81 },
  { id: "rr-boa-vista", label: "Boa Vista · RR", latitude: 2.8235, longitude: -60.6758 },
  { id: "ap-macapa", label: "Macapá · AP", latitude: 0.0349, longitude: -51.0694 },
];

export const DEFAULT_AREA = CAPITAL_AREAS[0];
