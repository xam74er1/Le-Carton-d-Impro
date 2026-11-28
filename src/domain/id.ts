let counter = 0;

/** Short, collision-resistant local id (no crypto needed: data never leaves the device). */
export function createId(): string {
  counter = (counter + 1) % 1_000_000;
  return `${Date.now().toString(36)}${counter.toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}
