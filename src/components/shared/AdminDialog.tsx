"use client";

import { useRouter } from "next/navigation";
import { useId, useLayoutEffect, useRef, useTransition } from "react";

// Modals for the forms of /admin. A button with "data-close" inside closes them.

type FrameProps = {
    ref: React.Ref<HTMLDialogElement>;
    title: React.ReactNode;
    closing?: boolean;
    onClose: () => void;
    children: React.ReactNode;
};

const Frame = ({ ref, title, closing, onClose, children }: FrameProps) => {
    const titleId = useId();

    return (
        <dialog
            ref={ref}
            aria-labelledby={titleId}
            // A click outside closes it as well, where the browser knows this.
            closedby="any"
            className={`m-auto w-full max-w-2xl slide-in border border-black/30 bg-white text-ink [--from:0_12px] backdrop:bg-black/50 ${closing ? "translate-y-3 opacity-0 backdrop:opacity-0" : ""}`}
            onCancel={(event) => {
                event.preventDefault();
                onClose();
            }}
            onClick={(event) => {
                if ((event.target as Element).closest("[data-close]")) onClose();
            }}
        >
            <div className="relative p-5 sm:p-6">
                <h2 id={titleId} className="mb-5 pr-10 text-lg font-semibold">
                    {title}
                </h2>
                {children}
                {/* Last, so that the first field gets the focus. */}
                <button type="button" data-close aria-label="Close" className="absolute top-4 right-4 grid size-9 cursor-pointer place-content-center transition-colors hover:bg-black/5">
                    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                        <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                </button>
            </div>
        </dialog>
    );
};

/** Open while the address of the page names what is edited, so Back closes it too. `back` is the address without that. */
export const EditDialog = ({ back, ...props }: { title: React.ReactNode; back: string; children: React.ReactNode }) => {
    const ref = useRef<HTMLDialogElement>(null);
    const router = useRouter();
    const [closing, start] = useTransition();

    // close() on unmount hands focus back to the button that opened it.
    useLayoutEffect(() => {
        const dialog = ref.current;
        dialog?.showModal();
        return () => dialog?.close();
    }, []);

    return <Frame {...props} ref={ref} closing={closing} onClose={() => start(() => router.push(back, { scroll: false }))} />;
};

/** A button with the modal that it opens. What the form answered is still there when it is opened again. */
export const AddDialog = ({ title, children }: { title: string; children: React.ReactNode }) => {
    const ref = useRef<HTMLDialogElement>(null);

    return (
        <>
            <button type="button" onClick={() => ref.current?.showModal()} className="cursor-pointer bg-brand px-4 py-2 text-sm font-semibold whitespace-nowrap text-black transition hover:bg-[#e6b400] active:scale-97">
                {title}
            </button>
            <Frame ref={ref} title={title} onClose={() => ref.current?.close()}>
                {children}
            </Frame>
        </>
    );
};
