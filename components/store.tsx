"use client";
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useMemo,
  type ReactNode,
} from "react";
import { products } from "@/lib/catalog";
import {
  addLine,
  consumeLines,
  cleanLines,
  STORAGE_KEY,
  lineKey,
  type RequestLine,
} from "@/lib/request.mjs";
type Store = {
  lines: RequestLine[];
  compare: string[];
  ready: boolean;
  add: (slug: string, variation: string, quantity?: number) => void;
  consume: (submitted: RequestLine[]) => void;
  remove: (slug: string, variation: string) => void;
  quantity: (slug: string, variation: string, n: number) => void;
  toggleCompare: (slug: string) => void;
  clear: () => void;
};
const Context = createContext<Store | null>(null);
export function StoreProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<RequestLine[]>([]);
  const [compare, setCompare] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");
  useEffect(() => {
    try {
      setLines(
        cleanLines(
          JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]"),
          products,
        ),
      );
      const c = JSON.parse(localStorage.getItem("saphry-compare") || "[]");
      if (Array.isArray(c))
        setCompare(
          [
            ...new Set(
              c.filter((s: unknown) => products.some((p) => p.slug === s)),
            ),
          ].slice(0, 3) as string[],
        );
    } catch {}
    setReady(true);
  }, []);
  useEffect(() => {
    if (ready) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
        localStorage.setItem("saphry-compare", JSON.stringify(compare));
      } catch {}
    }
  }, [lines, compare, ready]);
  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 3500);
    return () => clearTimeout(t);
  }, [notice]);
  const add = useCallback((slug: string, variation: string, quantity = 1) => {
    setLines((l) => addLine(l, { slug, variation, quantity }));
    setNotice("Configuration added to your cart");
  }, []);
  const remove = useCallback(
    (slug: string, variation: string) =>
      setLines((l) =>
        l.filter(
          (i) => lineKey(i.slug, i.variation) !== lineKey(slug, variation),
        ),
      ),
    [],
  );
  const quantity = useCallback(
    (slug: string, variation: string, n: number) =>
      setLines((l) =>
        l.map((i) =>
          lineKey(i.slug, i.variation) === lineKey(slug, variation)
            ? { ...i, quantity: Math.max(1, Math.min(99, n)) }
            : i,
        ),
      ),
    [],
  );
  const toggleCompare = useCallback(
    (slug: string) => {
      if (compare.includes(slug))
        setCompare((c) => c.filter((s) => s !== slug));
      else if (compare.length < 3) {
        setCompare((c) => [...c, slug]);
        setNotice("Service added to comparison");
      } else
        setNotice("Compare up to three services. Remove one to add another.");
    },
    [compare],
  );
  const consume = useCallback(
    (submitted: RequestLine[]) =>
      setLines((current) => consumeLines(current, submitted)),
    [],
  );
  const clear = useCallback(() => setLines([]), []);
  const value = useMemo(
    () => ({
      lines,
      compare,
      ready,
      add,
      remove,
      quantity,
      toggleCompare,
      clear,
      consume,
    }),
    [
      lines,
      compare,
      ready,
      add,
      remove,
      quantity,
      toggleCompare,
      clear,
      consume,
    ],
  );
  return (
    <Context.Provider value={value}>
      {children}
      <div className={`toast ${notice ? "visible" : ""}`} role="status">
        {notice}
      </div>
    </Context.Provider>
  );
}
export function useStore() {
  const value = useContext(Context);
  if (!value) throw Error("StoreProvider required");
  return value;
}
