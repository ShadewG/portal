"use client";

import { useEffect, useRef, type RefObject } from "react";

/**
 * Right-click menus (R-3680, SPEC rules 1-8): the shared helper lives in the workspace bar (/workspace/menu.js,
 * window.InsanityMenu, loaded by shell.js). Rows get our menu on right-click, long-press and Shift+F10 when the bar
 * loaded; without it nothing changes (the browser menu stays). Items: only what this person can do, destructive last.
 */
export interface MenuItem {
  label?: string; icon?: string; hint?: string; href?: string; newTab?: boolean;
  onSelect?: () => void; danger?: boolean; separator?: boolean; hidden?: boolean;
}
interface InsanityMenu {
  version: number;
  attach: (root: Node, match: string | ((el: Element) => boolean), getItems: (el: HTMLElement) => MenuItem[] | null) => () => void;
  copy: (text: string, o?: { toast?: string }) => Promise<boolean>;
  copyLink: (url: string) => Promise<boolean>;
  toast: (text: string, o?: { undo?: () => void }) => void;
}
declare global { interface Window { InsanityMenu?: InsanityMenu } }

/** Full https address of a page path on this Portal (location.origin: the real site live, the test copy on a test copy). */
export const pageLink = (path: string) => new URL(path, window.location.origin).href;
export const copyLink = (url: string) => window.InsanityMenu?.copyLink(url);
export const copyText = (text: string, toast: string) => window.InsanityMenu?.copy(text, { toast });

/** Attach the shared menu to rows matching `selector` inside `ref`. getItems reads the row (data attributes) and returns items. */
export function useInsanityMenu(ref: RefObject<HTMLElement | null>, selector: string, getItems: (el: HTMLElement) => MenuItem[] | null) {
  const items = useRef(getItems);
  items.current = getItems;
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let off: (() => void) | null = null;
    const go = () => { if (!off && window.InsanityMenu) off = window.InsanityMenu.attach(root, selector, (el) => items.current(el)); };
    go();
    if (!off) window.addEventListener("insanity:menu-ready", go, { once: true });
    return () => { window.removeEventListener("insanity:menu-ready", go); off?.(); };
  }, [ref, selector]);
}
