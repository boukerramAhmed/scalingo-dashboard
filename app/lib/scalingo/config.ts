export type ScalingoRegion = "osc-fr1" | "osc-secnum-fr1";

export function getRegion(): ScalingoRegion {
  const r = process.env.SCALINGO_REGION;
  if (r === "osc-secnum-fr1") return r;
  return "osc-fr1";
}

export function getApiBaseUrl(region: ScalingoRegion = getRegion()): string {
  return `https://api.${region}.scalingo.com/v1`;
}

export const AUTH_EXCHANGE_URL = "https://auth.scalingo.com/v1/tokens/exchange";

export function getApiToken(): string {
  const token = process.env.SCALINGO_API_TOKEN;
  if (!token) {
    throw new Error(
      "SCALINGO_API_TOKEN is not set. Create a token at https://dashboard.scalingo.com/account/tokens and export it.",
    );
  }
  return token;
}
