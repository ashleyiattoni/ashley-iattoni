import type { ReactNode } from "react";

/*
 * TEMPORARY: stand-ins for the removed Insight / ItemGrid blocks so the case studies that haven't been
 * restructured yet (bears-wellness, syncstone, bambeau, open-project) still build. Delete this file once
 * those pages move to the new accordion / carousel pattern.
 */

export function ItemGrid({ items, columns = 2 }: { items: { title: string; body: ReactNode }[]; columns?: 2 | 3 | 4 }) {
  const cols = { 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-2 xl:grid-cols-4" }[columns];
  return (
    <ul className={`grid gap-x-8 gap-y-8 ${cols}`}>
      {items.map((item) => (
        <li key={item.title} className="border-t border-line pt-4">
          <h3 className="text-[18px] leading-snug">{item.title}</h3>
          <p className="mt-2 text-[15px] leading-[1.6] text-fg/75">{item.body}</p>
        </li>
      ))}
    </ul>
  );
}

export function Insight({ children, source }: { label?: string; children: ReactNode; source?: string }) {
  return (
    <div className="max-w-[40ch]">
      <p className="font-serif text-[clamp(20px,2.2vw,28px)] leading-[1.25]">{children}</p>
      {source && <p className="meta mt-2">{source}</p>}
    </div>
  );
}
