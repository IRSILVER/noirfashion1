"use client";
import { useEffect, useRef, useState } from "react";
import type { Product } from "@/lib/types";
import { ProductCard } from "./ProductCard";

const PAGE = 12;

/** Shows the first products straight away and automatically adds more while the visitor scrolls down. */
export function InfiniteProductGrid({ products }: { products: Product[] }) {
  const [shown, setShown] = useState(PAGE);
  const sentinel = useRef<HTMLDivElement>(null);
  const more = shown < products.length;

  useEffect(() => {
    if (!more) return;
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => { if (entries.some((e) => e.isIntersecting)) setShown((n) => n + PAGE); },
      { rootMargin: "900px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [more, shown]);

  return (
    <>
      <div className="grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 xl:grid-cols-3 2xl:grid-cols-4">
        {products.slice(0, shown).map((p, i) => <ProductCard key={p.id} product={p} priority={i < 4} />)}
      </div>
      {more ? (
        <div ref={sentinel} className="mt-14 flex flex-col items-center gap-4 py-6" aria-live="polite">
          <span className="size-5 animate-spin rounded-full border border-line border-t-espresso" aria-hidden />
          <button type="button" onClick={() => setShown((n) => n + PAGE)} className="btn btn-outline">Toon meer</button>
        </div>
      ) : products.length > PAGE ? (
        <p className="mt-16 text-center text-[0.65rem] uppercase tracking-[0.26em] text-taupe">Je hebt alle {products.length} items gezien</p>
      ) : null}
    </>
  );
}
