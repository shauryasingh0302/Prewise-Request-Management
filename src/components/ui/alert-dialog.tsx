'use client';
import * as Dialog from '@radix-ui/react-alert-dialog';
import { Button } from './button';
export function ConfirmDialog({ title, description, action, variant = 'default', onConfirm, disabled }: { title: string; description: string; action: string; variant?: 'default' | 'destructive'; onConfirm: () => void; disabled?: boolean }) {
  return <Dialog.Root><Dialog.Trigger asChild><Button variant={variant} disabled={disabled}>{action}</Button></Dialog.Trigger>
    <Dialog.Portal><Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/50" /><Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-white p-6 shadow-2xl">
      <Dialog.Title className="text-lg font-bold text-slate-900">{title}</Dialog.Title><Dialog.Description className="mt-2 text-sm leading-6 text-slate-500">{description}</Dialog.Description>
      <div className="mt-6 flex justify-end gap-2"><Dialog.Cancel asChild><Button variant="secondary">Keep request</Button></Dialog.Cancel><Dialog.Action asChild><Button variant={variant} onClick={onConfirm}>{action}</Button></Dialog.Action></div>
    </Dialog.Content></Dialog.Portal></Dialog.Root>;
}
