/** What an action of /admin answers. Nothing means that it worked and there is nothing to say. */
export type Answer = {
  error?: string;
  message?: string;
  /** An address to load from scratch, when the person using the browser changed. Next.js keeps recent pages alive, and would show them again after redirect(). */
  open?: string;
} | void;

export const text = (form: FormData, name: string) => String(form.get(name) ?? "").trim();

export const isChecked = (form: FormData, name: string) => form.get(name) === "on";
