import { redirect } from 'next/navigation';

/** Search and browse are one page, so old search links keep working. */
export default function SearchPage({ searchParams }: { searchParams: { q?: string } }) {
  redirect(searchParams.q ? `/universities?q=${encodeURIComponent(searchParams.q)}` : '/universities');
}
