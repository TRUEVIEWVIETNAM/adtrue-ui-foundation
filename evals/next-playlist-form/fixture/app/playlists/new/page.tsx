/**
 * New playlist page. TODO: build it (see TASK.md).
 * Next.js 15 passes `searchParams` as a Promise: `{ error?: string }`.
 */
export default async function Page({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  void searchParams;
  return null;
}
