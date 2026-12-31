import "server-only";

/**
 * Whether anything the tracker sends is kept.
 *
 * On a Vercel deployment it is not: the file system there is read-only, and
 * no other store has been chosen yet (a database table, or a hosted analytics
 * service). So the tracker is not started there either: no id is put on a
 * visitor's device, and nothing is sent only to be thrown away.
 *
 * Kept apart from store.ts, which reads and writes files, so that the root
 * layout can ask without bringing the file system into every page.
 */
export function storeWritable() {
  return !process.env.VERCEL;
}
