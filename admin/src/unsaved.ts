import { useEffect } from "react";

let unsaved = false;

/** The page now open. A new article gets its own address here once it is saved. */
export const address = { current: location.hash };

export function replaceAddress(hash: string) {
  history.replaceState(null, "", hash);
  address.current = hash;
}

/** While true, leaving the page asks first. */
export function useUnsaved(value: boolean) {
  useEffect(() => {
    unsaved = value;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    if (value) addEventListener("beforeunload", warn);
    return () => {
      unsaved = false;
      removeEventListener("beforeunload", warn);
    };
  }, [value]);
}

export const mayLeave = () => !unsaved || confirm("Your changes are not saved. Leave without saving?");
