import { useEffect, useRef, type ReactNode } from "react";

// A <details> dropdown that closes on Escape, on a click outside and when focus goes into an iframe.
export default function Menu({ label, end, onOpen, children }: { label: ReactNode; end?: boolean; onOpen?: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);

  useEffect(() => {
    const close = () => {
      if (ref.current) ref.current.open = false;
    };
    const onPointer = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && close();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("pointerdown", onPointer);
    document.addEventListener("keydown", onKey);
    window.addEventListener("blur", close);
    return () => {
      document.removeEventListener("pointerdown", onPointer);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("blur", close);
    };
  }, []);

  return (
    <details ref={ref} className={end ? "menu end" : "menu"} onToggle={(e) => e.currentTarget.open && onOpen?.()}>
      <summary className="btn">{label} ▾</summary>
      <ul>{children}</ul>
    </details>
  );
}
