import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('fs/promises');

describe('lib/db', () => {
  let mockDatabase: any;

  beforeEach(() => {
    vi.clearAllMocks();
    // Reset the bun:sqlite mock for each test
    mockDatabase = {
      run: vi.fn(),
      prepare: vi.fn((sql: string) => ({
        all: vi.fn(() => []),
        get: vi.fn(() => undefined),
        run: vi.fn(),
      })),
    };
  });

  afterEach(() => {
    vi.resetModules();
  });

  describe('getDb', () => {
    it('returns database instance', async () => {
      vi.doMock('bun:sqlite', () => ({
        Database: class {
          constructor() {}
          run() {}
          prepare(sql: string) {
            return { all: vi.fn(), get: vi.fn(), run: vi.fn() };
          }
        },
      }));

      const { getDb } = await import('@/lib/db');
      const db = await getDb();
      expect(db).toBeDefined();
    });

    it('returns same instance on multiple calls (singleton)', async () => {
      vi.doMock('bun:sqlite', () => ({
        Database: class {
          constructor() {}
          run() {}
          prepare(sql: string) {
            return { all: vi.fn(), get: vi.fn(), run: vi.fn() };
          }
        },
      }));

      const { getDb } = await import('@/lib/db');
      const db1 = await getDb();
      const db2 = await getDb();
      expect(db1).toBe(db2);
    });
  });

  describe('query', () => {
    it('calls prepare().all() with parameters', async () => {
      const mockAll = vi.fn(() => [{ id: '1', title: 'Note' }]);
      const mockPrepare = vi.fn(() => ({
        all: mockAll,
        get: vi.fn(),
        run: vi.fn(),
      }));

      vi.doMock('bun:sqlite', () => ({
        Database: class {
          constructor() {}
          run() {}
          prepare(sql: string) {
            return mockPrepare(sql);
          }
        },
      }));

      const { query } = await import('@/lib/db');
      const result = await query('SELECT * FROM notes WHERE id = ?', ['note-123']);

      expect(mockPrepare).toHaveBeenCalled();
      expect(mockAll).toHaveBeenCalledWith('note-123');
      expect(result).toEqual([{ id: '1', title: 'Note' }]);
    });
  });

  describe('get', () => {
    it('calls prepare().get() with parameters', async () => {
      const mockGet = vi.fn(() => ({ id: '1', title: 'Note' }));
      const mockPrepare = vi.fn(() => ({
        all: vi.fn(),
        get: mockGet,
        run: vi.fn(),
      }));

      vi.doMock('bun:sqlite', () => ({
        Database: class {
          constructor() {}
          run() {}
          prepare(sql: string) {
            return mockPrepare(sql);
          }
        },
      }));

      const { get } = await import('@/lib/db');
      const result = await get('SELECT * FROM notes WHERE id = ?', ['note-123']);

      expect(mockGet).toHaveBeenCalledWith('note-123');
      expect(result).toEqual({ id: '1', title: 'Note' });
    });
  });

  describe('run', () => {
    it('calls prepare().run() with parameters', async () => {
      const mockRun = vi.fn();
      const mockPrepare = vi.fn(() => ({
        all: vi.fn(),
        get: vi.fn(),
        run: mockRun,
      }));

      vi.doMock('bun:sqlite', () => ({
        Database: class {
          constructor() {}
          run() {}
          prepare(sql: string) {
            return mockPrepare(sql);
          }
        },
      }));

      const { run } = await import('@/lib/db');
      await run('INSERT INTO notes (id, title) VALUES (?, ?)', ['note-123', 'Test Note']);

      expect(mockRun).toHaveBeenCalledWith('note-123', 'Test Note');
    });
  });
});
