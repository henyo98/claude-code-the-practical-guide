'use client';
import { useEditor, EditorContent } from '@tiptap/react';
import { StarterKit } from '@tiptap/starter-kit';
import { updateNote, toggleNoteSharing } from '@/app/actions/notes';
import { useRef, useEffect, useState, useTransition } from 'react';

function ToolbarButton({
  onClick,
  disabled,
  active,
  title,
  children,
}: {
  onClick: () => void;
  disabled: boolean;
  active: boolean;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <button
      type='button'
      onClick={onClick}
      disabled={disabled}
      title={title}
      className={`px-2 py-1 text-sm rounded transition-colors ${
        active
          ? 'bg-neutral-200 dark:bg-neutral-700 font-semibold'
          : 'hover:bg-neutral-200 dark:hover:bg-neutral-700'
      } disabled:opacity-40`}
    >
      {children}
    </button>
  );
}

export default function EditNoteForm({
  noteId,
  initialTitle,
  initialContent,
  initialIsPublic,
  initialPublicSlug,
}: {
  noteId: string;
  initialTitle: string;
  initialContent: Record<string, unknown>;
  initialIsPublic: boolean;
  initialPublicSlug: string | null;
}) {
  const contentRef = useRef<HTMLInputElement>(null);
  const [isPublic, setIsPublic] = useState(initialIsPublic);
  const [publicSlug, setPublicSlug] = useState(initialPublicSlug);
  const [isPending, startTransition] = useTransition();

  const editor = useEditor({
    extensions: [StarterKit],
    content: initialContent,
    immediatelyRender: false,
    onUpdate({ editor }) {
      if (contentRef.current) {
        contentRef.current.value = JSON.stringify(editor.getJSON());
      }
    },
  });

  useEffect(() => {
    if (editor && contentRef.current) {
      contentRef.current.value = JSON.stringify(editor.getJSON());
    }
  }, [editor]);

  return (
    <form action={updateNote.bind(null, noteId)} className='flex flex-col gap-6'>
      <div>
        <label htmlFor='title' className='block text-sm font-medium mb-1'>
          Title
        </label>
        <input
          id='title'
          name='title'
          type='text'
          required
          defaultValue={initialTitle}
          placeholder='Note title...'
          className='w-full rounded-lg border border-neutral-300 dark:border-neutral-700 bg-transparent px-4 py-2 text-base focus:outline-none focus:ring-2 focus:ring-neutral-400'
        />
      </div>
      <div>
        <label className='block text-sm font-medium mb-1'>Content</label>
        <div className='border border-neutral-300 dark:border-neutral-700 rounded-lg overflow-hidden focus-within:ring-2 focus-within:ring-neutral-400'>
          <div className='flex flex-wrap gap-1 border-b border-neutral-300 dark:border-neutral-700 px-2 py-1 bg-neutral-50 dark:bg-neutral-800'>
            <ToolbarButton
              onClick={() => editor?.chain().focus().toggleBold().run()}
              disabled={!editor}
              active={editor?.isActive('bold') ?? false}
              title='Bold'
            >
              B
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor?.chain().focus().toggleItalic().run()}
              disabled={!editor}
              active={editor?.isActive('italic') ?? false}
              title='Italic'
            >
              I
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
              disabled={!editor}
              active={editor?.isActive('heading', { level: 1 }) ?? false}
              title='Heading 1'
            >
              H1
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
              disabled={!editor}
              active={editor?.isActive('heading', { level: 2 }) ?? false}
              title='Heading 2'
            >
              H2
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
              disabled={!editor}
              active={editor?.isActive('heading', { level: 3 }) ?? false}
              title='Heading 3'
            >
              H3
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor?.chain().focus().setParagraph().run()}
              disabled={!editor}
              active={editor?.isActive('paragraph') ?? false}
              title='Paragraph'
            >
              P
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor?.chain().focus().toggleBulletList().run()}
              disabled={!editor}
              active={editor?.isActive('bulletList') ?? false}
              title='Bullet List'
            >
              • List
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor?.chain().focus().toggleCode().run()}
              disabled={!editor}
              active={editor?.isActive('code') ?? false}
              title='Inline Code'
            >
              `code`
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor?.chain().focus().toggleCodeBlock().run()}
              disabled={!editor}
              active={editor?.isActive('codeBlock') ?? false}
              title='Code Block'
            >
              ``` block
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor?.chain().focus().setHorizontalRule().run()}
              disabled={!editor}
              active={false}
              title='Horizontal Rule'
            >
              —
            </ToolbarButton>
          </div>
          <div className='min-h-[200px] rounded-b-lg px-4 py-3 prose prose-neutral dark:prose-invert max-w-none'>
            <EditorContent editor={editor} />
          </div>
        </div>
        <input ref={contentRef} type='hidden' name='content' />
      </div>
      <button
        type='submit'
        className='self-end rounded-lg bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 px-6 py-2 text-sm font-medium hover:opacity-80 transition-opacity'
      >
        Save Changes
      </button>
    </form>
    <div className='border-t border-neutral-300 dark:border-neutral-700 pt-6 mt-6'>
      <h2 className='text-lg font-semibold mb-4'>Public Sharing</h2>
      <button
        onClick={() => {
          startTransition(async () => {
            try {
              const result = await toggleNoteSharing(noteId, !isPublic);
              setIsPublic(!isPublic);
              setPublicSlug(result.publicSlug);
            } catch (error) {
              console.error('Failed to toggle sharing:', error);
            }
          });
        }}
        disabled={isPending}
        className='rounded-lg bg-neutral-200 dark:bg-neutral-800 text-neutral-900 dark:text-white px-4 py-2 text-sm font-medium hover:opacity-80 transition-opacity disabled:opacity-50'
      >
        {isPublic ? 'Disable Sharing' : 'Enable Sharing'}
      </button>
      {isPublic && publicSlug && (
        <div className='mt-4 p-4 bg-neutral-50 dark:bg-neutral-900 rounded-lg border border-neutral-300 dark:border-neutral-700'>
          <p className='text-sm text-neutral-600 dark:text-neutral-400 mb-2'>Share link:</p>
          <div className='flex items-center gap-2'>
            <input
              type='text'
              readOnly
              value={`${typeof window !== 'undefined' ? window.location.origin : ''}/p/${publicSlug}`}
              className='flex-1 rounded-lg border border-neutral-300 dark:border-neutral-700 bg-white dark:bg-neutral-800 px-3 py-2 text-sm font-mono text-neutral-900 dark:text-neutral-100'
            />
            <button
              type='button'
              onClick={() => {
                const url = `${window.location.origin}/p/${publicSlug}`;
                navigator.clipboard.writeText(url);
              }}
              className='rounded-lg bg-neutral-900 dark:bg-white text-white dark:text-neutral-900 px-3 py-2 text-sm font-medium hover:opacity-80 transition-opacity'
            >
              Copy
            </button>
          </div>
        </div>
      )}
    </div>
  </>;
}
