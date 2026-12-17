import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';
const buttonVariants = cva('inline-flex items-center justify-center gap-2 rounded-lg text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:pointer-events-none disabled:opacity-50', {
  variants: { variant: { default: 'bg-indigo-600 text-white hover:bg-indigo-700', secondary: 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50', destructive: 'bg-rose-600 text-white hover:bg-rose-700', ghost: 'text-slate-600 hover:bg-slate-100' }, size: { default: 'h-10 px-4', sm: 'h-9 px-3', lg: 'h-11 px-5' } },
  defaultVariants: { variant: 'default', size: 'default' },
});
export function Button({ className, variant, size, asChild = false, ...props }: React.ComponentProps<'button'> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot : 'button';
  return <Comp className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
