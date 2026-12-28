"use client";

import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

type ToastContent = { text: string; isError?: boolean };

type ToastProps = {
    toast: ToastContent | null;
    onClose: () => void;
};

export const Toast = ({ toast, onClose }: ToastProps) => {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!toast) return;
        // Shown again each time, so that it lies above a modal that was opened in between.
        ref.current?.hidePopover();
        ref.current?.showPopover();
        const timer = setTimeout(onClose, 5000);
        return () => clearTimeout(timer);
    }, [toast, onClose]);

    // The live region stays mounted so screen readers announce the message when it appears.
    return (
        <div ref={ref} role="status" popover="manual" className="pointer-events-none fixed inset-x-4 top-auto bottom-6 z-50 flex h-auto w-auto justify-center overflow-visible bg-transparent">
            <AnimatePresence>
                {toast && (
                    <motion.p
                        className={`max-w-xl border px-5 py-3 ${toast.isError ? "border-red-900 bg-red-50 text-red-900" : "border-foreground bg-brand text-foreground"}`}
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 40 }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    >
                        {toast.text}
                    </motion.p>
                )}
            </AnimatePresence>
        </div>
    )
}

const EVENT = "admin-toast";

/** Shows a toast in /admin. The form that asks for it may be gone by then, for example after a delete. */
export const showToast = (toast: ToastContent) => window.dispatchEvent(new CustomEvent(EVENT, { detail: toast }));

/** The place of the toasts in /admin. */
export const Toaster = () => {
    const [toast, setToast] = useState<ToastContent | null>(null);
    const close = useCallback(() => setToast(null), []);

    useEffect(() => {
        const show = (event: Event) => setToast((event as CustomEvent<ToastContent>).detail);
        window.addEventListener(EVENT, show);
        return () => window.removeEventListener(EVENT, show);
    }, []);

    return <Toast toast={toast} onClose={close} />;
};
