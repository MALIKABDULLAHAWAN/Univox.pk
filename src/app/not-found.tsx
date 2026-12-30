import Button from '@/components/ui/Button';

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl space-y-4 px-4 py-20 text-center">
      <h1 className="font-display text-2xl font-extrabold">We couldn&apos;t find that page</h1>
      <p className="text-sm text-text-muted">The link may be old or mistyped. You can search for the university or course instead.</p>
      <div className="flex flex-wrap justify-center gap-2">
        <Button href="/universities">Search universities</Button>
        <Button href="/" variant="secondary">Go home</Button>
      </div>
    </div>
  );
}
