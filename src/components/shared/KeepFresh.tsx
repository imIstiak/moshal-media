"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";

const QUARTER = 15 * 60 * 1000;
const MINUTE = 60 * 1000;

// News is fetched on the quarter hour and is ready a minute later. The random part keeps all readers from asking at the same moment.
const nextTime = () => (Math.floor(Date.now() / QUARTER) + 1) * QUARTER + MINUTE + Math.random() * MINUTE;

/** Updates a page that stays open, without moving the reader. A tab in the background waits until it is looked at again. */
export const KeepFresh = () => {
    const router = useRouter();

    useEffect(() => {
        let due = nextTime();
        const check = () => {
            // Without a connection, the browser would replace the page with an error.
            if (Date.now() < due || document.hidden || !navigator.onLine) return;
            due = nextTime();
            router.refresh();
        };
        const timer = setInterval(check, MINUTE / 2);
        document.addEventListener("visibilitychange", check);
        return () => {
            clearInterval(timer);
            document.removeEventListener("visibilitychange", check);
        };
    }, [router]);

    return null;
};
