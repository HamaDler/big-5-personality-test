import { ReactNode, useEffect, useRef } from 'react';

interface DialogProps {
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Modal window. The native dialog handles focus, Escape and the backdrop. */
export default function Dialog({ title, onClose, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog && !dialog.open) dialog.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="w-[calc(100%-2.5rem)] max-w-md rounded-md bg-canvas p-8 text-ink shadow-float backdrop:bg-charcoal/50"
    >
      <h2 id="dialog-title" className="mb-3 text-heading-md">
        {title}
      </h2>
      {children}
    </dialog>
  );
}
