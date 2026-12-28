"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";

type ToastProps = {
    message: string | null;
    onClose: () => void;
};

export const Toast = ({ message, onClose }: ToastProps) => {
    useEffect(() => {
        if (!message) return;
        const timer = setTimeout(onClose, 5000);
        return () => clearTimeout(timer);
    }, [message, onClose]);

    // The live region stays mounted so screen readers announce the message when it appears.
    return (
        <div role="status" className="pointer-events-none fixed inset-x-4 bottom-6 z-50 flex justify-center">
            <AnimatePresence>
                {message && (
                    <motion.p
                        className="border border-foreground bg-brand px-5 py-3 text-foreground"
                        initial={{ opacity: 0, y: 40 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 40 }}
                        transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    >
                        {message}
                    </motion.p>
                )}
            </AnimatePresence>
        </div>
    )
}
