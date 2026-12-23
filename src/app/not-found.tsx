import Button from '@/components/ui/Button';

export default function NotFound() {
  return (
    <div className="max-w-xl mx-auto px-4 py-20 text-center space-y-4">
      <h1 className="text-2xl font-display font-bold">We could not find that page</h1>
      <Button href="/universities">Browse universities</Button>
    </div>
  );
}
