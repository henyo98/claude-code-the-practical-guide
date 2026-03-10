import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { getSession } from '@/lib/auth-server';
import { redirect } from 'next/navigation';

vi.mock('better-sqlite3');

describe('notes actions', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetModules();
  });

  describe('createNote', () => {
    it('redirects to /authenticate when no session', async () => {
      vi.mocked(getSession).mockResolvedValue(null);

      const { createNote } = await import('@/app/actions/notes');
      const formData = new FormData();
      formData.set('title', 'Test Note');
      formData.set('content', '{"type":"doc"}');

      await expect(createNote(formData)).rejects.toThrow();
      expect(redirect).toHaveBeenCalledWith('/authenticate');
    });

    it('throws when title is empty', async () => {
      vi.mocked(getSession).mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
      } as any);

      const { createNote } = await import('@/app/actions/notes');
      const formData = new FormData();
      formData.set('title', '   ');
      formData.set('content', '{"type":"doc"}');

      await expect(createNote(formData)).rejects.toThrow('Title is required');
    });

    it('throws when content is invalid JSON', async () => {
      vi.mocked(getSession).mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
      } as any);

      const { createNote } = await import('@/app/actions/notes');
      const formData = new FormData();
      formData.set('title', 'Test Note');
      formData.set('content', '{invalid json}');

      await expect(createNote(formData)).rejects.toThrow('Invalid JSON in note content');
    });

    it('throws when content fails Tiptap schema validation', async () => {
      vi.mocked(getSession).mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
      } as any);

      const { createNote } = await import('@/app/actions/notes');
      const formData = new FormData();
      formData.set('title', 'Test Note');
      formData.set('content', '{"type":"invalid"}');

      await expect(createNote(formData)).rejects.toThrow('Invalid note content structure');
    });

    it('creates note and redirects on valid input', async () => {
      vi.mocked(getSession).mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
      } as any);

      const mockRun = vi.fn();
      const mockPrepare = vi.fn(() => ({
        run: mockRun,
      }));
      const Database = await import('better-sqlite3');
      (Database.default as any).mockImplementation(function () {
        return {
          prepare: mockPrepare,
        };
      });

      const { createNote } = await import('@/app/actions/notes');
      const formData = new FormData();
      formData.set('title', 'Test Note');
      formData.set('content', '{"type":"doc","content":[]}');

      await expect(createNote(formData)).rejects.toThrow();
      expect(redirect).toHaveBeenCalledWith(expect.stringMatching(/^\/notes\//));
    });
  });

  describe('updateNote', () => {
    it('redirects to /authenticate when no session', async () => {
      vi.mocked(getSession).mockResolvedValue(null);

      const { updateNote } = await import('@/app/actions/notes');
      const formData = new FormData();
      formData.set('title', 'Updated Note');
      formData.set('content', '{"type":"doc"}');

      await expect(updateNote('note-123', formData)).rejects.toThrow();
      expect(redirect).toHaveBeenCalledWith('/authenticate');
    });

    it('throws when title is empty', async () => {
      vi.mocked(getSession).mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
      } as any);

      const { updateNote } = await import('@/app/actions/notes');
      const formData = new FormData();
      formData.set('title', '   ');
      formData.set('content', '{"type":"doc"}');

      await expect(updateNote('note-123', formData)).rejects.toThrow('Title is required');
    });

    it('throws when content is invalid JSON', async () => {
      vi.mocked(getSession).mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
      } as any);

      const { updateNote } = await import('@/app/actions/notes');
      const formData = new FormData();
      formData.set('title', 'Updated Note');
      formData.set('content', '{invalid}');

      await expect(updateNote('note-123', formData)).rejects.toThrow(
        'Invalid JSON in note content',
      );
    });

    it('updates note and redirects on valid input', async () => {
      vi.mocked(getSession).mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
      } as any);

      const mockRun = vi.fn();
      const mockPrepare = vi.fn(() => ({
        run: mockRun,
      }));
      const Database = await import('better-sqlite3');
      (Database.default as any).mockImplementation(function () {
        return {
          prepare: mockPrepare,
        };
      });

      const { updateNote } = await import('@/app/actions/notes');
      const formData = new FormData();
      formData.set('title', 'Updated Note');
      formData.set('content', '{"type":"doc","content":[]}');

      await expect(updateNote('note-123', formData)).rejects.toThrow();
      expect(redirect).toHaveBeenCalledWith('/notes/note-123');
    });
  });

  describe('deleteNote', () => {
    it('redirects to /authenticate when no session', async () => {
      vi.mocked(getSession).mockResolvedValue(null);

      const { deleteNote } = await import('@/app/actions/notes');
      await expect(deleteNote('note-123')).rejects.toThrow();
      expect(redirect).toHaveBeenCalledWith('/authenticate');
    });

    it('deletes note and redirects on valid session', async () => {
      vi.mocked(getSession).mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
      } as any);

      const mockRun = vi.fn();
      const mockPrepare = vi.fn(() => ({
        run: mockRun,
      }));
      const Database = await import('better-sqlite3');
      (Database.default as any).mockImplementation(function () {
        return {
          prepare: mockPrepare,
        };
      });

      const { deleteNote } = await import('@/app/actions/notes');
      await expect(deleteNote('note-123')).rejects.toThrow();
      expect(redirect).toHaveBeenCalledWith('/dashboard');
    });
  });

  describe('toggleNoteSharing', () => {
    it('throws when no session', async () => {
      vi.mocked(getSession).mockResolvedValue(null);

      const { toggleNoteSharing } = await import('@/app/actions/notes');
      await expect(toggleNoteSharing('note-123', true)).rejects.toThrow('Unauthorized');
    });

    it('throws when note not found', async () => {
      vi.mocked(getSession).mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
      } as any);

      const mockGet = vi.fn(() => undefined);
      const mockPrepare = vi.fn(() => ({
        get: mockGet,
      }));
      const Database = await import('better-sqlite3');
      (Database.default as any).mockImplementation(function () {
        return {
          prepare: mockPrepare,
        };
      });

      const { toggleNoteSharing } = await import('@/app/actions/notes');
      await expect(toggleNoteSharing('note-123', true)).rejects.toThrow('Note not found');
    });

    it('generates new slug when enabling sharing without existing slug', async () => {
      vi.mocked(getSession).mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
      } as any);

      const mockRun = vi.fn();
      const mockGet = vi.fn(() => ({
        id: 'note-123',
        public_slug: null,
      }));
      const mockPrepare = vi.fn((sql: string) => {
        if (sql.includes('SELECT')) {
          return { get: mockGet };
        }
        return { run: mockRun };
      });
      const Database = await import('better-sqlite3');
      (Database.default as any).mockImplementation(function () {
        return {
          prepare: mockPrepare,
        };
      });

      const { toggleNoteSharing } = await import('@/app/actions/notes');
      const result = await toggleNoteSharing('note-123', true);

      expect(result.publicSlug).toBeDefined();
      expect(result.publicSlug).toMatch(/^[a-f0-9]{16}$/);
    });

    it('reuses existing slug when enabling sharing', async () => {
      vi.mocked(getSession).mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
      } as any);

      const mockRun = vi.fn();
      const mockGet = vi.fn(() => ({
        id: 'note-123',
        public_slug: 'existingslug1234',
      }));
      const mockPrepare = vi.fn((sql: string) => {
        if (sql.includes('SELECT')) {
          return { get: mockGet };
        }
        return { run: mockRun };
      });
      const Database = await import('better-sqlite3');
      (Database.default as any).mockImplementation(function () {
        return {
          prepare: mockPrepare,
        };
      });

      const { toggleNoteSharing } = await import('@/app/actions/notes');
      const result = await toggleNoteSharing('note-123', true);

      expect(result.publicSlug).toBe('existingslug1234');
    });

    it('disables sharing by setting is_public=0 and public_slug=NULL', async () => {
      vi.mocked(getSession).mockResolvedValue({
        user: { id: 'user-123', email: 'test@example.com' },
      } as any);

      const mockRun = vi.fn();
      const mockGet = vi.fn(() => ({
        id: 'note-123',
        public_slug: 'existingslug1234',
      }));
      const mockPrepare = vi.fn((sql: string) => {
        if (sql.includes('SELECT')) {
          return { get: mockGet };
        }
        return { run: mockRun };
      });
      const Database = await import('better-sqlite3');
      (Database.default as any).mockImplementation(function () {
        return {
          prepare: mockPrepare,
        };
      });

      const { toggleNoteSharing } = await import('@/app/actions/notes');
      const result = await toggleNoteSharing('note-123', false);

      expect(result.publicSlug).toBeNull();
      expect(mockRun).toHaveBeenCalledWith('note-123');
    });
  });
});
