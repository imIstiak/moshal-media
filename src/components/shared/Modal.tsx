"use client";

import { TorchMark } from "@/components/shared/TorchMark";
import { AnimatePresence, motion } from "motion/react";
import { useEffect, useLayoutEffect, useRef } from "react";

type ModalProps = {
    open: boolean;
    label: string;
    closeLabel: string;
    /** Slides down from the top and covers the whole screen, instead of opening as a panel. */
    fullScreen?: boolean;
    onClose: () => void;
    children: React.ReactNode;
};

export const Modal = ({ open, ...props }: ModalProps) => {
    return <AnimatePresence>{open && <Dialog {...props} />}</AnimatePresence>
}

const Dialog = ({ label, closeLabel, fullScreen, onClose, children }: Omit<ModalProps, "open">) => {
    const ref = useRef<HTMLDialogElement>(null);

    // showModal() gives the focus trap but focuses the close button first, so a search box is focused by hand.
    // close() on unmount hands focus back to where it was.
    useLayoutEffect(() => {
        const dialog = ref.current;
        dialog?.showModal();
        dialog?.querySelector("input")?.focus();
        return () => dialog?.close();
    }, []);

    // On a phone, people press Back to close a menu.
    useEffect(() => {
        window.addEventListener("popstate", onClose);
        return () => window.removeEventListener("popstate", onClose);
    }, [onClose]);

    return (
        <motion.dialog
            ref={ref}
            aria-label={label}
            className={`m-0 h-dvh max-h-none w-full max-w-none overflow-y-auto text-ink backdrop:bg-transparent ${fullScreen ? "bg-background" : "bg-black/60 px-4 py-20"}`}
            initial={fullScreen ? { y: "-100%" } : { opacity: 0 }}
            animate={fullScreen ? { y: 0 } : { opacity: 1 }}
            exit={fullScreen ? { y: "-100%" } : { opacity: 0 }}
            transition={fullScreen ? { duration: 0.5, ease: [0.2, 0.7, 0.2, 1] } : { duration: 0.2 }}
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            onClick={(event) => {
                const target = event.target as Element;
                // Close on a backdrop click, and when a link inside navigates away.
                if (target === event.currentTarget || target.closest("a")) onClose();
            }}
        >
            <motion.div
                className={`relative bg-background paper px-4 py-6 sm:px-8 ${fullScreen ? "min-h-full" : "mx-auto max-w-2xl"}`}
                initial={{ y: fullScreen ? 0 : 20 }}
                animate={{ y: 0 }}
                exit={{ y: fullScreen ? 0 : 20 }}
                transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
                <div className="flex items-center justify-between border-b-3 border-double pb-4">
                    <p className="label flex items-center gap-3">
                        <TorchMark className="size-11" />
                        {label}
                    </p>
                    <button
                        type="button"
                        aria-label={closeLabel}
                        onClick={onClose}
                        className="grid size-10 cursor-pointer place-content-center border transition-colors hover:bg-brand"
                    >
                        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
                            <path d="M5 5l14 14M19 5L5 19" />
                        </svg>
                    </button>
                </div>
                {children}
            </motion.div>
        </motion.dialog>
    )
}
