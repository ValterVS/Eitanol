import { describe, expect, it } from "vitest";
import { formatAge, formatDistance, formatPrice, priceParts } from "./format";

describe("formatPrice", () => {
  it("usa 3 casas e virgula", () => {
    expect(formatPrice(5.899)).toBe("5,899");
    expect(formatPrice(3.94)).toBe("3,940");
  });
});

describe("priceParts", () => {
  it("separa o ultimo digito sem arredondar", () => {
    expect(priceParts(6.249)).toEqual({ main: "6,24", last: "9" });
    expect(priceParts(6.19)).toEqual({ main: "6,19", last: "0" });
    expect(Object.values(priceParts(5.899)).join("")).toBe(formatPrice(5.899));
  });
});

describe("formatDistance", () => {
  it("formata metros e quilometros", () => {
    expect(formatDistance(587)).toBe("590 m");
    expect(formatDistance(1455)).toBe("1,5 km");
    expect(formatDistance(12400)).toBe("12 km");
  });
});

describe("formatAge", () => {
  const now = new Date("2026-12-01T12:00:00Z");
  it("descreve idades relativas", () => {
    expect(formatAge("2026-12-01T11:59:40Z", now)).toBe("agora");
    expect(formatAge("2026-12-01T11:35:00Z", now)).toBe("há 25 min");
    expect(formatAge("2026-12-01T09:00:00Z", now)).toBe("há 3 h");
    expect(formatAge("2026-11-30T10:00:00Z", now)).toBe("há 1 dia");
    expect(formatAge("2026-11-21T12:00:00Z", now)).toBe("há 10 dias");
  });
});
