"use client";

import type { Answer } from "@/lib/form";
import { unstable_rethrow } from "next/navigation";
import { createContext, Fragment, use, useLayoutEffect, useState, useSyncExternalStore, useTransition } from "react";

const Pending = createContext(false);

type ActionFormProps = {
    action: (form: FormData) => Promise<Answer>;
    /** Empties the fields after it worked, for forms that add something. */
    clear?: boolean;
    /** For fields elsewhere in the row of a table: they name this id as their "form". */
    id?: string;
    className?: string;
    children: React.ReactNode;
};

/** A form of /admin. It keeps what was typed when something goes wrong, and shows the answer of its action. */
export const ActionForm = ({ action, clear, id, className, children }: ActionFormProps) => {
    const [answer, setAnswer] = useState<Answer>();
    const [version, setVersion] = useState(0);
    const [pending, start] = useTransition();

    // Next.js keeps recent pages alive. Typed text may still be there when someone comes back, but not an old answer.
    useLayoutEffect(() => () => setAnswer(undefined), []);

    const send = (form: FormData) =>
        start(async () => {
            try {
                const answer = await action(form);
                if (answer?.open) return window.location.assign(answer.open);
                if (clear && !answer?.error) setVersion((version) => version + 1);
                setAnswer(answer);
            } catch (error) {
                unstable_rethrow(error);
                setAnswer({ error: "This did not work, and nothing was saved. Check your connection and try again." });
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
                <Fragment key={version}>{children}</Fragment>
                <div aria-live="polite" className="order-last basis-full empty:hidden">
                    {answer?.error && <p className="rise mt-4 border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-900">{answer.error}</p>}
                    {answer?.message && <p className="rise mt-4 border border-green-300 bg-green-50 px-4 py-3 text-sm text-green-900 select-text">{answer.message}</p>}
                </div>
            </form>
        </Pending>
    );
};

const looks = {
    primary: "bg-brand font-semibold text-black hover:bg-[#e6b400]",
    plain: "border border-black/20 bg-white hover:bg-black/5",
    danger: "border border-red-300 bg-white text-red-800 hover:bg-red-50",
    // The clear border makes it as high as the buttons beside it.
    switch: "group flex items-center gap-2.5 border border-transparent",
};

type ActionButtonProps = Omit<React.ComponentProps<"button">, "onClick"> & {
    look?: keyof typeof looks;
    /** A question to answer before the form is sent. */
    question?: string;
};

const subscribe = () => () => {};

export const ActionButton = ({ look = "plain", question, disabled, className = "", ...props }: ActionButtonProps) => {
    const pending = use(Pending);
    // Before the page's code runs, the browser would send the form by itself: without the question, and with passwords in the address.
    const isReady = useSyncExternalStore(subscribe, () => true, () => false);

    return (
        <button
            {...props}
            disabled={disabled || !isReady}
            aria-disabled={pending}
            className={`cursor-pointer px-3 py-1.5 text-sm whitespace-nowrap transition active:scale-97 aria-disabled:cursor-wait aria-disabled:opacity-60 ${disabled ? "opacity-40" : ""} ${looks[look]} ${className}`}
            onClick={(event) => {
                if (pending || (question && !window.confirm(question))) event.preventDefault();
            }}
        />
    );
};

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
