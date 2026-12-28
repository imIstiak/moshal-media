"use client";

import { CloseDialog, Confirm, useDialog } from "@/components/shared/AdminDialog";
import { buttonLooks, buttonShape } from "@/components/shared/AdminUi";
import { showToast } from "@/components/shared/Toast";
import type { Answer } from "@/lib/form";
import { unstable_rethrow } from "next/navigation";
import { createContext, use, useLayoutEffect, useRef, useState, useSyncExternalStore, useTransition } from "react";

const Pending = createContext(false);

type ActionFormProps = {
    action: (form: FormData) => Promise<Answer>;
    /** Leaves the modal around it open after it worked, for a form that changes only a part of what is in there. */
    stay?: boolean;
    /** For fields elsewhere in the row of a table: they name this id as their "form". */
    id?: string;
    className?: string;
    children: React.ReactNode;
};

/** A form of /admin. It keeps what was typed when something goes wrong, shows the answer of its action in a toast, and closes its modal when it worked. */
export const ActionForm = ({ action, stay, id, className, children }: ActionFormProps) => {
    const [answer, setAnswer] = useState<Answer>();
    const closeDialog = use(CloseDialog);
    const [pending, start] = useTransition();

    // Next.js keeps recent pages alive. Typed text may still be there when someone comes back, but not an old answer.
    useLayoutEffect(() => () => setAnswer(undefined), []);

    const send = (form: FormData) =>
        start(async () => {
            try {
                const answer = await action(form);
                if (answer?.open) return window.location.assign(answer.open);
                setAnswer(answer);
                showToast({ text: answer?.error ?? answer?.message ?? "Saved.", isError: Boolean(answer?.error) });
                if (!answer?.error && !answer?.note && !stay) closeDialog?.();
            } catch (error) {
                unstable_rethrow(error);
                const text = "This did not work, and nothing was saved. Check your connection and try again.";
                setAnswer({ error: text });
                showToast({ text, isError: true });
            }
        });

    return (
        <Pending value={pending}>
            <form
                id={id}
                className={className}
                // Not given to "action": React would then empty the fields after every answer, even an error.
                onSubmit={(event) => {
                    event.preventDefault();
                    send(new FormData(event.currentTarget, (event.nativeEvent as SubmitEvent).submitter));
                }}
            >
                {answer?.note ? (
                    <>
                        <p className="border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-900 select-text">{answer.note}</p>
                        <button type="button" data-close className={`mt-5 ${buttonShape} ${buttonLooks.plain}`}>
                            Close
                        </button>
                    </>
                ) : (
                    children
                )}
                <div aria-live="polite" className="order-last basis-full empty:hidden">
                    {answer?.error && <p className="rise mt-4 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">{answer.error}</p>}
                </div>
            </form>
        </Pending>
    );
};

type ActionButtonProps = Omit<React.ComponentProps<"button">, "onClick"> & {
    look?: keyof typeof buttonLooks;
    /** A question to answer before the form is sent. */
    question?: string;
};

const subscribe = () => () => {};

export const ActionButton = ({ look = "plain", question, disabled, className = "", ...props }: ActionButtonProps) => {
    const ref = useRef<HTMLButtonElement>(null);
    const dialog = useDialog();
    const pending = use(Pending);
    // Before the page's code runs, the browser would send the form by itself: without the question, and with passwords in the address.
    const isReady = useSyncExternalStore(subscribe, () => true, () => false);

    return (
        <>
            <button
                {...props}
                ref={ref}
                disabled={disabled || !isReady}
                aria-disabled={pending}
                className={`${buttonShape} aria-disabled:cursor-wait aria-disabled:opacity-60 ${disabled ? "opacity-40" : ""} ${buttonLooks[look]} ${className}`}
                onClick={(event) => {
                    if (pending || question) event.preventDefault();
                    if (question && !pending) dialog.open();
                }}
            />
            {question && <Confirm dialog={dialog} question={question} yes={look === "danger" ? props.children : "Continue"} onYes={() => ref.current?.form?.requestSubmit(ref.current)} />}
        </>
    );
};

/** The end of a form in a modal: the button that sends it, and one that closes the modal. */
export const FormButtons = ({ look = "primary", ...props }: ActionButtonProps) => (
    <div className="mt-5 flex items-center gap-4">
        <ActionButton look={look} {...props} />
        <button type="button" data-close className="cursor-pointer text-sm underline underline-offset-4">
            Cancel
        </button>
    </div>
);

type ActionSwitchProps = Omit<ActionButtonProps, "look" | "role"> & { on: boolean };

/** An on/off switch that sends its form when flipped. Give it a name that is the same in both states. */
export const ActionSwitch = ({ on, children, ...props }: ActionSwitchProps) => {
    // It moves at once, and goes back by itself when the change could not be saved.
    const isOn = use(Pending) ? !on : on;

    return (
        <ActionButton {...props} look="switch" role="switch" aria-checked={isOn}>
            {children}
            <span aria-hidden className={`h-5 w-9 border p-0.5 transition-colors ${isOn ? "border-black bg-brand" : "border-black/50 bg-white group-hover:bg-black/5"}`}>
                <span className={`block size-3.5 transition-transform motion-reduce:transition-none ${isOn ? "translate-x-4 bg-black" : "bg-black/50"}`} />
            </span>
        </ActionButton>
    );
};
