// ══════════════════════════════════════════════
// Recycle Bin storage over the VirtualFS
// ══════════════════════════════════════════════
//
// An item sent to the Recycle Bin moves into RECYCLE_FOLDER under a stored
// name (DC1, DC2.txt, ...), as in Windows 98. The index file keeps one record
// per item: its stored name, its original path and its deletion date. Both
// live in the VirtualFS, so the bin survives a reload.
import { VirtualFS, FileExistsError, PermissionDeniedError, basename } from './virtual-fs.js';
import { createListenerSet } from './listener-set.mjs';
import { once } from './once.mjs';

export const RECYCLE_FOLDER = '/C:/RECYCLED';
const INDEX_PATH = `${RECYCLE_FOLDER}/INFO2`;

/**
 * @typedef {object} RecycledItem
 * @property {string} id - Stored name inside RECYCLE_FOLDER, for example 'DC3.txt'.
 * @property {string} name - The item's name where it came from.
 * @property {string} originalPath - VirtualFS path the item was sent from.
 * @property {string} deletedAt - ISO date of the send.
 * @property {'file' | 'directory'} type
 */

/** @typedef {{ next: number, items: RecycledItem[] }} RecycleIndex */

function extensionOf(name) {
  const dot = name.lastIndexOf('.');
  return dot > 0 ? name.slice(dot) : '';
}

/** Ancestors of `path` below the root, outermost first: '/C:/a/b' → ['/C:', '/C:/a']. */
function ancestorsOf(path) {
  const parts = path.split('/').filter(Boolean);
  return parts.slice(0, -1).map((_, index) => '/' + parts.slice(0, index + 1).join('/'));
}

/** @param {VirtualFS} fs */
export function createRecycleBin(fs) {
  const changes = createListenerSet();
  // Every operation reads and rewrites the index; run them one at a time.
  let queue = Promise.resolve();

  // The storage folder and its index exist only once something has been sent,
  // so opening an empty Recycle Bin leaves no folder in C:\.
  const createStorage = once(async () => {
    for (const dir of ['/C:', RECYCLE_FOLDER]) {
      if (!(await fs.exists(dir))) await fs.mkdir(dir, { system: dir === RECYCLE_FOLDER });
    }
    if (!(await fs.exists(INDEX_PATH))) {
      await fs.writeFile(INDEX_PATH, JSON.stringify({ next: 1, items: [] }), { system: true });
    }
  });

  /** @returns {Promise<RecycleIndex>} An empty index while nothing has been sent. */
  async function readIndex() {
    if (!(await fs.exists(INDEX_PATH))) return { next: 1, items: [] };
    const content = await fs.readFile(INDEX_PATH);
    return JSON.parse(typeof content === 'string' ? content : await new Blob([content]).text());
  }

  /** @param {RecycleIndex} index */
  async function writeIndex(index) {
    await fs.writeFile(INDEX_PATH, JSON.stringify(index));
  }

  /**
   * @template T
   * @param {(index: RecycleIndex) => Promise<T>} operation
   * @param {boolean} mutates - Notify subscribers when the operation succeeds.
   * @param {boolean} [creates] - Create the storage first (only `send` does).
   * @returns {Promise<T>}
   */
  function run(operation, mutates, creates = false) {
    const result = queue.then(async () => {
      await fs.init();
      if (creates) await createStorage();
      return operation(await readIndex());
    });
    queue = result.catch(() => {});
    if (mutates) result.then(() => changes.emit()).catch(() => {});
    return result;
  }

  /** Throw when `path` or anything inside it is a protected system item. */
  async function assertNotSystem(path, type) {
    if (await fs.isSystem(path)) throw new PermissionDeniedError(path, 'delete');
    if (type !== 'directory') return;
    for (const entry of await fs.readdir(path)) {
      const child = `${path}/${entry.name}`;
      if (entry.system) throw new PermissionDeniedError(child, 'delete');
      if (entry.type === 'directory') await assertNotSystem(child, entry.type);
    }
  }

  /** Records whose stored item is still there, oldest first. */
  async function present(index) {
    const items = [];
    for (const item of index.items) {
      if (await fs.exists(`${RECYCLE_FOLDER}/${item.id}`)) items.push(item);
    }
    return items;
  }

  return {
    /**
     * Move the item at `path` into the Recycle Bin. A system item, the bin's
     * own folder and anything inside it cannot be sent.
     * @param {string} path
     * @returns {Promise<RecycledItem>}
     */
    send(path) {
      return run(
        async (index) => {
          const stat = await fs.stat(path);
          const originalPath = stat.path;
          if (originalPath === RECYCLE_FOLDER || originalPath.startsWith(RECYCLE_FOLDER + '/')) {
            throw new PermissionDeniedError(originalPath, 'delete');
          }
          await assertNotSystem(originalPath, stat.type);

          const name = basename(originalPath);
          const suffix = stat.type === 'directory' ? '' : extensionOf(name);
          let next = index.next;
          while (await fs.exists(`${RECYCLE_FOLDER}/DC${next}${suffix}`)) next += 1;

          /** @type {RecycledItem} */
          const item = {
            id: `DC${next}${suffix}`,
            name,
            originalPath,
            deletedAt: new Date().toISOString(),
            type: stat.type === 'directory' ? 'directory' : 'file',
          };
          await fs.rename(originalPath, `${RECYCLE_FOLDER}/${item.id}`);
          await writeIndex({ next: next + 1, items: [...(await present(index)), item] });
          return item;
        },
        true,
        true
      );
    },

    /** @returns {Promise<RecycledItem[]>} Items in the bin, oldest first. */
    list() {
      return run(present, false);
    },

    /**
     * Put the item back at its original path, recreating missing parent
     * folders. Throws FileExistsError and changes nothing when that path is taken.
     * @param {string} id
     */
    restore(id) {
      return run(async (index) => {
        const items = await present(index);
        const item = items.find((candidate) => candidate.id === id);
        if (!item) throw new Error(`'${id}' is not in the Recycle Bin`);
        if (await fs.exists(item.originalPath)) throw new FileExistsError(item.originalPath);

        for (const ancestor of ancestorsOf(item.originalPath)) {
          if (!(await fs.exists(ancestor))) await fs.mkdir(ancestor);
        }
        await fs.rename(`${RECYCLE_FOLDER}/${item.id}`, item.originalPath);
        await writeIndex({ ...index, items: items.filter((candidate) => candidate !== item) });
        return item;
      }, true);
    },

    /** Delete every item in the bin for good. */
    empty() {
      return run(async (index) => {
        const items = await present(index);
        if (items.length === 0) return;
        for (const item of items) {
          await fs.rm(`${RECYCLE_FOLDER}/${item.id}`, { recursive: true });
        }
        await writeIndex({ ...index, items: [] });
      }, true);
    },

    /** Call `listener` after each send, restore and empty. */
    subscribe: changes.subscribe,
  };
}

// The VirtualFS instance Explorer shares with the bin. Each instance caches
// folder listings until another instance's change message arrives, so a folder
// view must read through the bin's own instance to see a send or restore at once.
export const shellFs = new VirtualFS();

export const recycleBin = createRecycleBin(shellFs);
