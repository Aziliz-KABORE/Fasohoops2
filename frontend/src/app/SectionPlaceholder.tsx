import { Card } from '@/shared/ui/Card';

export function SectionPlaceholder({ title }: { title: string }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <Card>
        <h1 className="font-serif text-3xl text-brand-navy dark:text-white">{title}</h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          Module prêt à être branché aux Étapes 4 et 5.
        </p>
      </Card>
    </div>
  );
}
