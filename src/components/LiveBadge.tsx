// شارة "مباشر" مع نقطة نابضة
import { cn } from '@/lib/utils';

export function LiveBadge({ elapsed }: { elapsed?: number | null }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-live px-2 py-0.5',
        'text-xs font-bold text-white'
      )}
    >
      <span className="h-1.5 w-1.5 animate-pulse-live rounded-full bg-white" />
      {elapsed != null ? `'${elapsed}` : 'مباشر'}
    </span>
  );
}
