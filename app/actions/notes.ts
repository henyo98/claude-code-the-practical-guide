'use server';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getSession } from '@/lib/auth-server';

// Zod schema for Tiptap JSON validation
const TextMarkSchema = z.object({
  type: z.enum(['bold', 'italic', 'strike', 'code', 'link']),
  attrs: z.record(z.string(), z.unknown()).optional(),
});

const TextNodeSchema = z.object({
  type: z.literal('text'),
  text: z.string(),
  marks: z.array(TextMarkSchema).optional(),
});

const BlockNodeSchema: z.ZodType<any> = z.lazy(() =>
  z.object({
    type: z.enum([
      'paragraph',
      'heading',
      'bulletList',
      'orderedList',
      'listItem',
      'codeBlock',
      'blockquote',
      'horizontalRule',
    ]),
    attrs: z.record(z.string(), z.unknown()).optional(),
    content: z.array(z.union([TextNodeSchema, BlockNodeSchema])).optional(),
  }),
);

const TiptapDocSchema = z.object({
  type: z.literal('doc'),
  content: z.array(BlockNodeSchema).max(500).optional(),
});

export async function createNote(formData: FormData) {
  const session = await getSession();
  if (!session) redirect('/authenticate');

  const title = (formData.get('title') as string).trim();
  const contentJsonString = (formData.get('content') as string) || '{}';

  if (!title) throw new Error('Title is required');

  // Parse and validate JSON content
  let parsedContent;
  try {
    parsedContent = JSON.parse(contentJsonString);
  } catch {
    throw new Error('Invalid JSON in note content');
  }

  const validationResult = TiptapDocSchema.safeParse(parsedContent);
  if (!validationResult.success) {
    throw new Error('Invalid note content structure');
  }

  const Database = (await import('better-sqlite3')).default;
  const db = new Database('data/app.db');

  const id = crypto.randomUUID();
  const now = Math.floor(Date.now() / 1000);
  db.prepare(
    `INSERT INTO notes (id, user_id, title, content_json, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)`,
  ).run(id, session.user.id, title, contentJsonString, now, now);

  redirect(`/notes/${id}`);
}

export async function updateNote(noteId: string, formData: FormData) {
  const session = await getSession();
  if (!session) redirect('/authenticate');

  const title = (formData.get('title') as string).trim();
  const contentJsonString = (formData.get('content') as string) || '{}';

  if (!title) throw new Error('Title is required');

  // Parse and validate JSON content
  let parsedContent;
  try {
    parsedContent = JSON.parse(contentJsonString);
  } catch {
    throw new Error('Invalid JSON in note content');
  }

  const validationResult = TiptapDocSchema.safeParse(parsedContent);
  if (!validationResult.success) {
    throw new Error('Invalid note content structure');
  }

  const Database = (await import('better-sqlite3')).default;
  const db = new Database('data/app.db');

  const now = Math.floor(Date.now() / 1000);
  db.prepare(
    'UPDATE notes SET title = ?, content_json = ?, updated_at = ? WHERE id = ? AND user_id = ?',
  ).run(title, contentJsonString, now, noteId, session.user.id);

  redirect(`/notes/${noteId}`);
}

export async function deleteNote(noteId: string) {
  const session = await getSession();
  if (!session) redirect('/authenticate');

  const Database = (await import('better-sqlite3')).default;
  const db = new Database('data/app.db');

  db.prepare('DELETE FROM notes WHERE id = ? AND user_id = ?').run(noteId, session.user.id);

  redirect('/dashboard');
}

export async function toggleNoteSharing(
  noteId: string,
  isPublic: boolean,
): Promise<{ publicSlug: string | null }> {
  const session = await getSession();
  if (!session) throw new Error('Unauthorized');

  const Database = (await import('better-sqlite3')).default;
  const db = new Database('data/app.db');

  // Verify note exists and belongs to user
  const note = db
    .prepare('SELECT id, public_slug FROM notes WHERE id = ? AND user_id = ?')
    .get(noteId, session.user.id) as { id: string; public_slug: string | null } | undefined;

  if (!note) throw new Error('Note not found');

  if (isPublic) {
    let publicSlug = note.public_slug;
    if (!publicSlug) {
      publicSlug = crypto.randomUUID().replace(/-/g, '').slice(0, 16);
    }
    db.prepare('UPDATE notes SET is_public = 1, public_slug = ? WHERE id = ?').run(
      publicSlug,
      noteId,
    );
    return { publicSlug };
  } else {
    db.prepare('UPDATE notes SET is_public = 0, public_slug = NULL WHERE id = ?').run(noteId);
    return { publicSlug: null };
  }
}
