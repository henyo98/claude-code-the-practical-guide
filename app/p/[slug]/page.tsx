import { notFound } from 'next/navigation';

function renderInline(content: any[]) {
  if (!content) return '';
  return content
    .map((node: any) => {
      let text = node.text || '';
      if (node.marks) {
        node.marks.forEach((mark: any) => {
          if (mark.type === 'bold') text = `<strong>${text}</strong>`;
          if (mark.type === 'italic') text = `<em>${text}</em>`;
          if (mark.type === 'strike') text = `<s>${text}</s>`;
          if (mark.type === 'code')
            text = `<code class="bg-neutral-100 dark:bg-neutral-800 px-1 rounded text-sm">${text}</code>`;
        });
      }
      return text;
    })
    .join('');
}

export default async function PublicNote({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;

  const Database = (await import('better-sqlite3')).default;
  const db = new Database('data/app.db');

  const note = db
    .prepare('SELECT * FROM notes WHERE public_slug = ? AND is_public = 1')
    .get(slug) as any;

  if (!note) notFound();

  const content = note.content_json ? JSON.parse(note.content_json) : {};

  return (
    <main className='max-w-3xl mx-auto px-6 py-10'>
      <div className='mb-8'>
        <h1 className='text-3xl font-bold mb-2'>{note.title}</h1>
        <p className='text-sm text-neutral-500'>
          {new Date(note.created_at * 1000).toLocaleDateString()}
        </p>
      </div>
      <div className='prose prose-neutral dark:prose-invert max-w-none space-y-4'>
        {content.content?.map((block: any, idx: number) => {
          if (block.type === 'paragraph') {
            return (
              <p
                key={idx}
                dangerouslySetInnerHTML={{
                  __html: renderInline(block.content),
                }}
              />
            );
          }
          if (block.type === 'heading') {
            const level = block.attrs?.level || 2;
            const Tag = `h${level}` as any;
            return (
              <Tag
                key={idx}
                dangerouslySetInnerHTML={{
                  __html: renderInline(block.content),
                }}
              />
            );
          }
          if (block.type === 'bulletList') {
            return (
              <ul key={idx} className='list-disc list-inside space-y-1'>
                {block.content?.map((item: any, i: number) => (
                  <li
                    key={i}
                    dangerouslySetInnerHTML={{
                      __html: renderInline(item.content?.[0]?.content || []),
                    }}
                  />
                ))}
              </ul>
            );
          }
          if (block.type === 'orderedList') {
            return (
              <ol key={idx} className='list-decimal list-inside space-y-1'>
                {block.content?.map((item: any, i: number) => (
                  <li
                    key={i}
                    dangerouslySetInnerHTML={{
                      __html: renderInline(item.content?.[0]?.content || []),
                    }}
                  />
                ))}
              </ol>
            );
          }
          if (block.type === 'codeBlock') {
            const code = block.content?.map((c: any) => c.text).join('\n') || '';
            return (
              <pre
                key={idx}
                className='bg-neutral-100 dark:bg-neutral-800 p-4 rounded-lg overflow-x-auto'
              >
                <code className='text-sm font-mono text-neutral-900 dark:text-neutral-100'>
                  {code}
                </code>
              </pre>
            );
          }
          if (block.type === 'blockquote') {
            return (
              <blockquote
                key={idx}
                className='border-l-4 border-neutral-300 dark:border-neutral-700 pl-4 italic text-neutral-700 dark:text-neutral-300'
                dangerouslySetInnerHTML={{
                  __html: renderInline(block.content?.[0]?.content || []),
                }}
              />
            );
          }
          if (block.type === 'horizontalRule') {
            return <hr key={idx} className='border-neutral-300 dark:border-neutral-700' />;
          }
          return null;
        })}
      </div>
    </main>
  );
}
