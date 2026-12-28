"use client";

import { buttonLooks, buttonShape } from "@/components/shared/AdminUi";
import { useRouter } from "next/navigation";
import { createContext, useId, useLayoutEffect, useRef, useState, useTransition } from "react";
import { flushSync } from "react-dom";

// The modals of /admin. A button with "data-close" inside closes them.

/** Closes the modal around a form, once the form is saved. */
export const CloseDialog = createContext<(() => void) | null>(null);

/** A modal that is made anew each time it opens, so its fields never show what was typed before. */
export const useDialog = () => {
    const ref = useRef<HTMLDialogElement>(null);
    const [times, setTimes] = useState(0);
    const open = () => {
        flushSync(() => setTimes((times) => times + 1));
        ref.current?.showModal();
    };
    return { ref, times, open, close: () => ref.current?.close() };
};

const hasTypedText = (dialog: HTMLElement) =>
    [...dialog.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>("input:not([type=hidden], [type=checkbox]), textarea")].some(
        // A textarea reports its line breaks differently from how they were saved.
        ({ value, defaultValue }) => value !== defaultValue.replace(/\r\n?/g, "\n"),
    );

type FrameProps = {
    ref: React.Ref<HTMLDialogElement>;
    title: React.ReactNode;
    width?: string;
    closing?: boolean;
    /** A filter closes when it is used, and typed text in it is not worth a question. */
    isFilter?: boolean;
    onClose: () => void;
    children: React.ReactNode;
};

const Frame = ({ ref, title, width = "max-w-2xl", closing, isFilter, onClose, children }: FrameProps) => {
    const titleId = useId();
    const question = useDialog();
    const close = (dialog: HTMLElement) => (!isFilter && hasTypedText(dialog) ? question.open() : onClose());

    return (
        <dialog
            ref={ref}
            aria-labelledby={titleId}
            // A click outside closes it as well, where the browser knows this.
            closedby="any"
            className={`m-auto w-full ${width} slide-in border border-amber-300 bg-white text-left text-base font-normal whitespace-normal text-ink [--from:0_12px] backdrop:bg-muted/50 ${closing ? "translate-y-3 opacity-0 backdrop:opacity-0" : ""}`}
            onCancel={(event) => {
                // Modals inside this one, and file fields, send this event too.
                if (event.target !== event.currentTarget) return;
                event.preventDefault();
                close(event.currentTarget);
            }}
            onClick={(event) => {
                // Or closing a modal inside this one would close both.
                event.stopPropagation();
                if ((event.target as Element).closest("[data-close]")) close(event.currentTarget);
            }}
            onSubmit={isFilter ? onClose : undefined}
        >
            <div className="relative p-5 sm:p-6">
                <h2 id={titleId} className="mb-5 pr-10 text-lg font-semibold">
                    {title}
                </h2>
                <CloseDialog value={onClose}>{children}</CloseDialog>
                {/* Last, so that the first field gets the focus. */}
                <button type="button" data-close aria-label="Close" className="absolute top-4 right-4 grid size-9 cursor-pointer place-content-center transition-colors hover:bg-amber-100">
                    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden>
                        <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                </button>
            </div>
            <Confirm dialog={question} question="What you typed is not saved." yes="Close without saving" onYes={onClose} />
        </dialog>
    );
};

type ConfirmProps = {
    dialog: ReturnType<typeof useDialog>;
    question: string;
    /** The button that goes on. */
    yes: React.ReactNode;
    onYes: () => void;
};

/** Asks before something that cannot be undone. */
export const Confirm = ({ dialog: { ref, times, close }, question, yes, onYes }: ConfirmProps) =>
    times > 0 && (
        <Frame key={times} ref={ref} title="Are you sure?" width="max-w-md" onClose={close}>
            <p className="text-sm">{question}</p>
            <div className="mt-5 flex justify-end gap-2">
                {/* First, so that the Enter key does no harm. */}
                <button type="button" data-close className={`${buttonShape} ${buttonLooks.plain}`}>
                    Cancel
                </button>
                <button
                    type="button"
                    className={`${buttonShape} ${buttonLooks.danger}`}
                    onClick={() => {
                        close();
                        onYes();
                    }}
                >
                    {yes}
                </button>
            </div>
        </Frame>
    );

type DialogButtonProps = {
    title: string;
    /** The text of the button, when it is shorter than the title. */
    name?: string;
    look?: keyof typeof buttonLooks;
    isFilter?: boolean;
    children: React.ReactNode;
};

/** A button with the modal that it opens. */
export const DialogButton = ({ title, name, look = "primary", isFilter, children }: DialogButtonProps) => {
    const { ref, times, open, close } = useDialog();

    return (
        <>
            <button type="button" aria-haspopup="dialog" aria-label={name && title} onClick={open} className={`${buttonShape} ${buttonLooks[look]} ${look === "primary" ? "px-4! py-2!" : ""}`}>
                {name ?? title}
            </button>
            {times > 0 && (
                <Frame key={times} ref={ref} title={title} isFilter={isFilter} onClose={close}>
                    {children}
                </Frame>
            )}
        </>
    );
};

/** What a table leaves out, for people who may look but not edit. */
export const ViewButton = ({ name, rows }: { name: string; rows: [name: string, value: React.ReactNode][] }) => (
    <DialogButton title={`View ${name}`} name="View" look="plain">
        <dl className="divide-y divide-amber-200 border-y border-amber-200 text-sm">
            {rows.map(([name, value], i) => (
                <div key={i} className="grid gap-1 py-2.5 sm:grid-cols-[10rem_1fr] sm:gap-4">
                    <dt className="text-muted">{name}</dt>
                    <dd className="min-w-0 wrap-anywhere">{value || "–"}</dd>
                </div>
            ))}
        </dl>
    </DialogButton>
);

/** Open while the address of the page names what is edited, so Back closes it too. `back` is the address without that. */
export const EditDialog = ({ back, ...props }: { title: React.ReactNode; width?: string; back: string; children: React.ReactNode }) => {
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
