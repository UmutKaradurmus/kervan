type StorageLike = Pick<Storage, 'getItem' | 'setItem'>;

/** JSON values under `kervan:<key>`. Works in memory when storage is blocked; never throws; validate what you read. */
export function createStore(access: () => StorageLike): { read(key: string): unknown; write(key: string, value: unknown): void } {
  const memory = new Map<string, string>();
  return {
    read(key) {
      try { return JSON.parse(memory.get(key) ?? access().getItem(`kervan:${key}`) ?? 'null') as unknown; } catch { return null; }
    },
    write(key, value) {
      const text = JSON.stringify(value);
      try { access().setItem(`kervan:${key}`, text); } catch { memory.set(key, text); }
    },
  };
}
