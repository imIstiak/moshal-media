"use client";

import { useEffect, useRef, useState } from "react";

const boxesOf = (form?: HTMLFormElement | null) => [...(form?.querySelectorAll<HTMLInputElement>("input[name=id]") ?? [])];

type SelectionBarProps = {
  /** The buttons that change the selected news. */
  children: React.ReactNode;
  /** Shown at the end of the bar. */
  side: React.ReactNode;
};

/** The top of a list of news: ticks all of them, counts the ticked ones, and offers what can be done with them. */
export const SelectionBar = ({ children, side }: SelectionBarProps) => {
  const all = useRef<HTMLInputElement>(null);
  const [count, setCount] = useState(0);
  const [total, setTotal] = useState(0);

  // On every render, because rows leave the list after a change.
  useEffect(() => {
    const form = all.current?.form;
    const update = () => {
      const boxes = boxesOf(form);
      setCount(boxes.filter(({ checked }) => checked).length);
      setTotal(boxes.length);
    };
    update();
    form?.addEventListener("change", update);
    return () => form?.removeEventListener("change", update);
  });

  return (
    <div className="top-16 z-[5] flex min-h-14 flex-wrap items-center gap-x-4 gap-y-2 border border-b-0 border-amber-200 bg-white px-4 py-2.5 text-sm sm:sticky">
      <label className="flex min-w-28 cursor-pointer items-center gap-3 font-medium">
        <input
          ref={all}
          type="checkbox"
          aria-label="Select all"
          className="tick-box"
          checked={count > 0 && count === total}
          onChange={({ currentTarget: { form, checked } }) => {
            for (const box of boxesOf(form)) box.checked = checked;
          }}
        />
        {count ? `${count} selected` : "Select all"}
      </label>
      <fieldset disabled={!count} aria-label="Change the selected news" className="flex flex-wrap gap-2 border-amber-200 transition-opacity duration-300 disabled:opacity-40 max-sm:order-last max-sm:w-full sm:border-l sm:pl-4">
        {children}
      </fieldset>
      <span className="ml-auto whitespace-nowrap text-muted">{side}</span>
    </div>
  );
};
