export function toSlug(input: string): string {
  return (
    input
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "item"
  );
}

export interface SlugQueryableModel {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  findFirst: (args: any) => Promise<unknown>;
}

/**
 * Generates a unique slug for any Prisma model delegate with a slug field.
 */
export async function generateUniqueSlug(
  model: SlugQueryableModel,
  name: string,
  field = "slug"
): Promise<string> {
  const base = toSlug(name);
  let candidate = base;
  let counter = 2;

  while (true) {
    const existing = await model.findFirst({
      where: { [field]: candidate },
      select: { id: true },
    });
    if (!existing) {
      return candidate;
    }
    candidate = `${base}-${counter}`;
    counter += 1;
  }
}
