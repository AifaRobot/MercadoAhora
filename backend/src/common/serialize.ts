/**
 * Converts a Prisma model instance to a plain JS object before passing
 * to plainToInstance. This prevents class-transformer from reading Prisma's
 * reflect-metadata (which maps Decimal fields to the Decimal class) and
 * instead treats all values as plain JSON primitives.
 */
export function serialize<T>(data: T): T {
  return JSON.parse(JSON.stringify(data));
}
