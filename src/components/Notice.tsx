import { ReactNode } from 'react';
import { Info } from 'lucide-react';

/** A quiet message that sits in the page. */
export default function Notice({
  title,
  children,
}: {
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="flex gap-4 rounded-md bg-canvas-soft p-6">
      <Info aria-hidden="true" className="mt-0.5 h-5 w-5 flex-shrink-0" />
      <div>
        <p className="font-bold">{title}</p>
        <div className="mt-1 text-body-sm text-muted">{children}</div>
      </div>
    </div>
  );
}
