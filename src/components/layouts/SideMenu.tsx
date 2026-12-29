"use client";

import { Modal } from "@/components/shared/Modal";
import { dictionary, type Locale } from "@/data/dictionary";
import type { Category } from "@/lib/content";
import { motion, stagger } from "motion/react";
import Link from "next/link";

type SideMenuProps = {
    locale: Locale;
    categories: Category[];
    open: boolean;
    onClose: () => void;
};

const item = { closed: { opacity: 0, y: -10 }, open: { opacity: 1, y: 0 } };

export const SideMenu = ({ locale, categories, open, onClose }: SideMenuProps) => {
    const t = dictionary[locale];

    const link = (path: string, name: string, className: string) => (
        <motion.li key={path} variants={item}>
            <Link href={path || "/"} className={`block py-2 ${className}`}>
                <span className="highlight">{name}</span>
            </Link>
        </motion.li>
    );

    return (
        <Modal open={open} label={t.menu} closeLabel={t.close} fullScreen onClose={onClose}>
            <motion.aside
                id="side-menu"
                initial="closed"
                animate="open"
                variants={{ open: { transition: { delayChildren: stagger(0.03, { startDelay: 0.2 }) } } }}
            >
                <nav aria-label={t.menu}>
                    <ul className="grid grid-cols-2 gap-x-6 py-4">
                        {categories.map(({ slug, name }) => link(`/category/${slug}`, name, "headline text-base sm:text-2xl"))}
                    </ul>
                    <ul className="grid grid-cols-2 gap-x-6 border-t pt-4">
                        {link("", t.home, "label")}
                        {Object.entries(t.pages).map(([slug, name]) => link(`/${slug}`, name, "label"))}
                    </ul>
                </nav>
            </motion.aside>
        </Modal>
    )
}
