"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { readLib, removeLib, clearLib, type LibItem } from "@/lib/local";
import { attachRipple, Icon, Sheet } from "./ui";
import { pop, buzz } from "@/lib/motion";

export function LibrarySheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [items, setItems] = useState<LibItem[]>([]);
  useEffect(() => {
    const load = () => setItems(readLib());
    if (open) load();
    addEventListener("px:lib", load);
    return () => removeEventListener("px:lib", load);
  }, [open]);

  return (
    <Sheet open={open} onClose={onClose} title="Pustaka simpanan">
      {items.length === 0 ? (
        <div className="ap-empty" style={{ padding: "26px 10px" }}>
          Belum ada yang disimpan. Ketuk ikon bookmark pada tulisan untuk menyimpannya di perangkat ini.
        </div>
      ) : (
        <>
          {items.map(it => (
            <div key={it.id} className="lib-row">
              <span className="lib-ic"><Icon name="bookmark" size={17} fill /></span>
              <span className="lib-b">
                <Link href={`/post/${it.id}`} onClick={onClose}><b>{it.title}</b></Link>
                <span>{it.readMin} mnt baca · disimpan {new Date(it.ts).toLocaleDateString("id-ID", { day: "numeric", month: "short" })}</span>
              </span>
              <button className="btn b-text" style={{ minHeight: 34 }} aria-label={`Hapus ${it.title}`}
                onPointerDown={attachRipple}
                onClick={() => { setItems(removeLib(it.id)); pop(420); buzz(5); }}>
                <Icon name="close" size={17} />
              </button>
            </div>
          ))}
          <button className="btn b-outlined" style={{ width: "100%", marginTop: 6 }}
            onPointerDown={attachRipple}
            onClick={() => { setItems(clearLib()); pop(360); }}>
            <Icon name="delete_sweep" size={17} />Kosongkan pustaka
          </button>
        </>
      )}
    </Sheet>
  );
}
