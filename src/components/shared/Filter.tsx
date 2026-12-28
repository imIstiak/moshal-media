import { DialogButton } from "@/components/shared/AdminDialog";
import { FormButtons } from "@/components/shared/ActionForm";
import Form from "next/form";
import Link from "next/link";

type FilterProps = {
    /** The address of the page without a filter. */
    path: string;
    /** What it is filtered by now, in words. */
    chosen: string[];
    /** The fields. */
    children: React.ReactNode;
};

/** The filter button of a page in /admin. The choice is kept in the address. */
export const Filter = ({ path, chosen, children }: FilterProps) => (
    <div role="search" className="flex flex-wrap items-center justify-end gap-2 text-sm">
        {chosen.map((text) => (
            <span key={text} className="max-w-full truncate bg-amber-100 px-3 py-1.5">
                {text}
            </span>
        ))}
        {chosen.length > 0 && (
            <Link href={path} className="px-2 py-1.5 underline underline-offset-4">
                Clear
            </Link>
        )}
        <DialogButton title="Filter" isFilter>
            <Form action={path}>
                {children}
                <FormButtons>Filter</FormButtons>
            </Form>
        </DialogButton>
    </div>
);
