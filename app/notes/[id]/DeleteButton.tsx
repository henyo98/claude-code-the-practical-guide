'use client';

import { useRef } from 'react';
import { deleteNote } from '@/app/actions/notes';

export default function DeleteButton({ noteId }: { noteId: string }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  const handleDelete = async () => {
    await deleteNote(noteId);
  };

  return (
    <>
      <button
        onClick={() => dialogRef.current?.showModal()}
        className='rounded-lg bg-red-600 text-white px-4 py-2 text-sm font-medium hover:opacity-80 transition-opacity'
      >
        Delete
      </button>

      <dialog
        ref={dialogRef}
        className='rounded-lg shadow-lg bg-white dark:bg-neutral-900 p-6 max-w-sm'
      >
        <h2 className='text-lg font-semibold mb-4 text-neutral-900 dark:text-neutral-100'>
          Delete Note
        </h2>
        <p className='text-neutral-600 dark:text-neutral-400 mb-6'>
          Are you sure you want to delete this note? This action cannot be undone.
        </p>
        <div className='flex gap-3 justify-end'>
          <button
            onClick={() => dialogRef.current?.close()}
            className='rounded-lg border border-neutral-300 dark:border-neutral-700 px-4 py-2 text-sm font-medium hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-colors'
          >
            Cancel
          </button>
          <form action={handleDelete} style={{ display: 'contents' }}>
            <button
              type='submit'
              className='rounded-lg bg-red-600 text-white px-4 py-2 text-sm font-medium hover:opacity-80 transition-opacity'
            >
              Delete
            </button>
          </form>
        </div>
      </dialog>
    </>
  );
}
