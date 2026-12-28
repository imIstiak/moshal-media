"use client";

import { useFormStatus } from "react-dom";

type SubmitButtonProps = {
  children: React.ReactNode;
  className?: string;
  /** A question to answer before the form is sent. */
  question?: string;
};

export const SubmitButton = ({ children, className = "underline underline-offset-4 hover:bg-brand", question }: SubmitButtonProps) => {
  const { pending } = useFormStatus();

  return (
    <button
      className={`cursor-pointer disabled:cursor-wait disabled:opacity-60 ${className}`}
      disabled={pending}
      onClick={(event) => {
        if (question && !window.confirm(question)) event.preventDefault();
      }}
    >
      {pending ? "Working…" : children}
    </button>
  );
};
