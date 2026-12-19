/**
 * Localizacao pelo navegador, isolada em funcoes puras e testaveis.
 *
 * Privacidade: a posicao fica apenas em memoria, durante a sessao. Nada e
 * gravado no navegador nem enviado ao backend alem das coordenadas da
 * busca em andamento (que o backend nao armazena).
 *
 * A Geolocation API so funciona em contexto seguro (HTTPS ou localhost).
 */

export interface Coordinates {
  latitude: number;
  longitude: number;
  /** Raio de incerteza em metros, informado pelo navegador. */
  accuracy: number;
}

export type GeoState =
  | { status: "idle" }
  | { status: "requesting" }
  | { status: "granted"; coords: Coordinates; imprecise: boolean }
  /** O usuario (ou o navegador) negou a permissao. Nao pedimos de novo. */
  | { status: "denied" }
  /** Sem API, contexto inseguro (HTTP) ou posicao indisponivel. */
  | { status: "unavailable"; reason: "unsupported" | "insecure" | "position" }
  | { status: "timeout" };

export type GeoResult = Exclude<GeoState, { status: "idle" } | { status: "requesting" }>;

/** Acima disto (em metros) a posicao e tratada como imprecisa. */
export const IMPRECISE_ACCURACY_METERS = 1500;

export const POSITION_OPTIONS: PositionOptions = {
  enableHighAccuracy: true,
  timeout: 15000,
  maximumAge: 60000,
};

// Codigos de GeolocationPositionError (constantes da especificacao).
const PERMISSION_DENIED = 1;
const POSITION_UNAVAILABLE = 2;
const TIMEOUT = 3;

export function fromPosition(position: Pick<GeolocationPosition, "coords">): GeoResult {
  const { latitude, longitude, accuracy } = position.coords;
  return {
    status: "granted",
    coords: { latitude, longitude, accuracy },
    imprecise: !(accuracy <= IMPRECISE_ACCURACY_METERS),
  };
}

export function fromPositionError(error: Pick<GeolocationPositionError, "code">): GeoResult {
  switch (error.code) {
    case PERMISSION_DENIED:
      return { status: "denied" };
    case TIMEOUT:
      return { status: "timeout" };
    case POSITION_UNAVAILABLE:
    default:
      return { status: "unavailable", reason: "position" };
  }
}

export interface GeoEnvironment {
  geolocation: Geolocation | undefined;
  isSecureContext: boolean;
}

/** Pede a posicao atual uma unica vez. Nunca rejeita: erros viram estados. */
export function requestPosition(env: GeoEnvironment, options: PositionOptions = POSITION_OPTIONS): Promise<GeoResult> {
  if (!env.isSecureContext) return Promise.resolve({ status: "unavailable", reason: "insecure" });
  if (!env.geolocation) return Promise.resolve({ status: "unavailable", reason: "unsupported" });
  const geolocation = env.geolocation;
  return new Promise((resolve) => {
    geolocation.getCurrentPosition(
      (position) => resolve(fromPosition(position)),
      (error) => resolve(fromPositionError(error)),
      options,
    );
  });
}

/**
 * Consulta o estado da permissao SEM disparar o pedido ao usuario.
 * Retorna null quando o navegador nao oferece a Permissions API.
 */
export async function queryPermission(
  permissions: Permissions | undefined,
): Promise<PermissionState | null> {
  if (!permissions?.query) return null;
  try {
    const status = await permissions.query({ name: "geolocation" });
    return status.state;
  } catch {
    return null;
  }
}

/** Mensagem curta para cada estado (exibida ao usuario). */
export function describeGeoState(state: GeoState): string | null {
  switch (state.status) {
    case "idle":
      return null;
    case "requesting":
      return "Obtendo sua localização…";
    case "granted":
      return state.imprecise
        ? `Localização aproximada (±${Math.round(state.coords.accuracy / 100) / 10} km). Ajuste a área no mapa se precisar.`
        : null;
    case "denied":
      return "Localização bloqueada. Escolha a área manualmente ou libere o acesso nas configurações do navegador.";
    case "timeout":
      return "A localização demorou demais para responder. Tente de novo ou escolha a área.";
    case "unavailable":
      if (state.reason === "insecure") return "Localização só funciona em conexão segura (HTTPS). Escolha a área manualmente.";
      if (state.reason === "unsupported") return "Este navegador não oferece localização. Escolha a área manualmente.";
      return "Não foi possível determinar sua localização. Tente de novo ou escolha a área.";
  }
}
