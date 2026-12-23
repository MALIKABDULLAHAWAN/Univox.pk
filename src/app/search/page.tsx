import { redirect } from 'next/navigation';

/** Search and browse are one page, so old search links keep working. */
export default async function SearchPage(props: { searchParams: Promise<{ q?: string }> }) {
  const searchParams = await props.searchParams;
  redirect(searchParams.q ? `/universities?q=${encodeURIComponent(searchParams.q)}` : '/universities');
}
