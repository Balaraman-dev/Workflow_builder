// Angular replacement for the old React clsx/tailwind-merge utils.
// These React dependencies have been removed. This file now provides
// a lightweight class-name joiner using only native JS.
export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(' ');
}
