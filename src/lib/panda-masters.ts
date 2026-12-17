import { prisma } from "@/lib/prisma";

export interface MasterNameMaps {
  languageById: Map<number, string>;
  ceremonyById: Map<number, string>;
}

export async function getMasterNameMaps(): Promise<MasterNameMaps> {
  const [languages, ceremonies] = await Promise.all([
    prisma.languageMaster.findMany({
      select: { id: true, name: true },
    }),
    prisma.ceremonyMaster.findMany({
      select: { id: true, name: true },
    }),
  ]);

  return {
    languageById: new Map(languages.map((l) => [l.id, l.name])),
    ceremonyById: new Map(ceremonies.map((c) => [c.id, c.name])),
  };
}

export function resolveMasterNames<
  T extends { languageIds?: unknown; serviceIds?: unknown },
>(profile: T, maps: MasterNameMaps) {
  const languageIds = parseNumberIdArray(profile.languageIds);
  const serviceIds = parseNumberIdArray(profile.serviceIds);

  return {
    ...profile,
    languageIds,
    serviceIds,
    languages: languageIds
      .map((id) => maps.languageById.get(id))
      .filter((n): n is string => Boolean(n)),
    services: serviceIds
      .map((id) => maps.ceremonyById.get(id))
      .filter((n): n is string => Boolean(n)),
  };
}

export function parseNumberIdArray(input: unknown): number[] {
  if (!Array.isArray(input)) return [];
  return Array.from(
    new Set(
      input
        .map((v) => Number(v))
        .filter((n) => Number.isInteger(n) && n > 0)
    )
  );
}
