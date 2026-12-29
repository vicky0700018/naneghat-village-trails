import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Badge, Btn, Field, Icon, ImageInput, Img, Modal, Select, confirmAsk, toast } from "@/components/kit";
import { BiField, FilterBar, PageHead } from "@/components/dash/DashUi";
import { GALLERY_CATS } from "@/lib/catalog";
import { uid } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { noindex } from "@/lib/seo";
import { patch, remove, upsert, useDb } from "@/lib/store";
import type { GalleryItem } from "@/lib/types";

export const Route = createFileRoute("/admin/_dash/gallery")({
  head: () => noindex("Gallery Management"),
  component: AdminGallery,
});

const blankItem = (): GalleryItem => ({
  id: "",
  title: { en: "", mr: "" },
  category: "nature",
  image: "img:hero",
  featured: false,
});

function AdminGallery() {
  const { t, tx } = useT();
  const db = useDb();
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("all");
  const [editing, setEditing] = useState<GalleryItem | null>(null);

  const list = db.gallery
    .filter((g) => cat === "all" || g.category === cat)
    .filter((g) => `${g.title.en} ${g.title.mr}`.toLowerCase().includes(q.trim().toLowerCase()));

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editing.title.en.trim().length < 2 || !editing.image) {
      return toast.error(t("Enter a caption and choose an image."));
    }
    const item: GalleryItem = {
      ...editing,
      id: editing.id || uid("G"),
      title: { en: editing.title.en.trim(), mr: (editing.title.mr || editing.title.en).trim() },
    };
    if (!upsert("gallery", item)) return toast.error(t("Could not save. Browser storage is full."));
    toast.success(t("Photo saved"));
    setEditing(null);
  };

  const del = async (g: GalleryItem) => {
    if (
      await confirmAsk({
        title: t("Delete photo?"),
        message: `${tx(g.title)} ${t("will be removed from the gallery.")}`,
        confirmLabel: t("Delete"),
        danger: true,
      })
    ) {
      remove("gallery", g.id);
      toast.info(t("Photo deleted"));
    }
  };

  return (
    <div>
      <PageHead
        title={t("Gallery Management")}
        subtitle={t("Add, edit, delete photos and pick which images are featured on the homepage.")}
        action={
          <Btn variant="gold" onClick={() => setEditing(blankItem())}>
            <Icon name="plus" size={16} /> {t("Add Photo")}
          </Btn>
        }
      />

      <FilterBar search={q} onSearch={setQ} placeholder={t("Search gallery captions…")}>
        <Select value={cat} onChange={(e) => setCat(e.target.value)} className="w-auto">
          <option value="all">{t("All categories")}</option>
          {GALLERY_CATS.map((c) => (
            <option key={c.id} value={c.id}>{t(c.label)}</option>
          ))}
        </Select>
      </FilterBar>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {list.map((g) => (
          <article key={g.id} className="overflow-hidden rounded-2xl border bg-card shadow-soft">
            <div className="relative aspect-[4/3]">
              <Img src={g.image} alt={tx(g.title)} className="h-full w-full" />
              {g.featured && <Badge className="absolute top-2.5 left-2.5 bg-gold text-night">{t("Featured")}</Badge>}
            </div>
            <div className="p-4">
              <p className="truncate font-semibold text-deep">{tx(g.title)}</p>
              <p className="text-xs text-muted-foreground">{t(GALLERY_CATS.find((c) => c.id === g.category)?.label ?? g.category)}</p>
              <div className="mt-3 flex flex-wrap gap-1.5">
                <Btn
                  size="sm"
                  variant={g.featured ? "gold" : "soft"}
                  onClick={() => patch("gallery", g.id, { featured: !g.featured })}
                >
                  <Icon name="star" size={13} fill={g.featured} /> {g.featured ? t("Featured") : t("Feature")}
                </Btn>
                <Btn size="sm" variant="soft" onClick={() => setEditing({ ...g })}>
                  <Icon name="edit" size={13} /> {t("Edit")}
                </Btn>
                <Btn size="sm" variant="ghost" onClick={() => del(g)}>
                  <Icon name="trash" size={14} className="text-destructive" />
                </Btn>
              </div>
            </div>
          </article>
        ))}
      </div>

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? t("Edit Photo") : t("Add Photo")} wide>
        {editing && (
          <form onSubmit={save} className="space-y-4">
            <BiField label={t("Caption")} value={editing.title} onChange={(v) => setEditing({ ...editing, title: v })} required />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label={t("Category")}>
                <Select value={editing.category} onChange={(e) => setEditing({ ...editing, category: e.target.value })}>
                  {GALLERY_CATS.map((c) => (
                    <option key={c.id} value={c.id}>{t(c.label)}</option>
                  ))}
                </Select>
              </Field>
              <Field label={t("Homepage featured")}>
                <Select value={editing.featured ? "1" : "0"} onChange={(e) => setEditing({ ...editing, featured: e.target.value === "1" })}>
                  <option value="1">{t("Yes")}</option>
                  <option value="0">{t("No")}</option>
                </Select>
              </Field>
            </div>
            <div>
              <span className="mb-1.5 block text-sm font-semibold">{t("Photo")}</span>
              <ImageInput value={editing.image} onChange={(image) => setEditing({ ...editing, image })} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Btn variant="soft" onClick={() => setEditing(null)}>{t("Cancel")}</Btn>
              <Btn type="submit" variant="gold">{t("Save Photo")}</Btn>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
