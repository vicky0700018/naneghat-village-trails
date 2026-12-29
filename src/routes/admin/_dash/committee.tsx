import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, DemoNote, Field, Icon, ImageInput, Img, Input, Modal, Select, StatusBadge, confirmAsk, toast } from "@/components/kit";
import { BiField, FilterBar, PageHead, TableWrap, tdCls, thCls } from "@/components/dash/DashUi";
import { uid } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { noindex } from "@/lib/seo";
import { patch, remove, upsert, useDb } from "@/lib/store";
import type { Member } from "@/lib/types";

export const Route = createFileRoute("/admin/_dash/committee")({
  head: () => noindex("Committee Management"),
  component: AdminCommittee,
});

function AdminCommittee() {
  const { t, tx } = useT();
  const db = useDb();
  const [q, setQ] = useState("");
  const [editing, setEditing] = useState<Member | null>(null);

  const blank = (): Member => ({
    id: "",
    name: "",
    designation: { en: "", mr: "" },
    intro: { en: "", mr: "" },
    mobile: "+91 00000 00000",
    email: "info@example.com",
    photo: "",
    active: true,
    order: db.committee.length + 1,
  });

  const list = [...db.committee]
    .sort((a, b) => a.order - b.order)
    .filter((m) => `${m.name} ${m.designation.en} ${m.designation.mr}`.toLowerCase().includes(q.trim().toLowerCase()));

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (editing.name.trim().length < 2 || editing.designation.en.trim().length < 2) {
      return toast.error(t("Enter member name and designation."));
    }
    const item: Member = {
      ...editing,
      id: editing.id || uid("M"),
      name: editing.name.trim(),
      designation: { en: editing.designation.en.trim(), mr: (editing.designation.mr || editing.designation.en).trim() },
      intro: { en: editing.intro.en.trim(), mr: (editing.intro.mr || editing.intro.en).trim() },
    };
    if (!upsert("committee", item)) return toast.error(t("Could not save. Browser storage is full."));
    toast.success(t("Committee member saved"));
    setEditing(null);
  };

  const del = async (m: Member) => {
    if (
      await confirmAsk({
        title: t("Remove committee member?"),
        message: `${m.name} ${t("will be removed from the committee list.")}`,
        confirmLabel: t("Delete"),
        danger: true,
      })
    ) {
      remove("committee", m.id);
      toast.info(t("Committee member removed"));
    }
  };

  return (
    <div className="space-y-5">
      <PageHead
        title={t("Committee Management")}
        subtitle={t("Manage the Naneghat Gramparyatan Samiti members displayed on About Us and Committee pages.")}
        action={
          <Btn variant="gold" onClick={() => setEditing(blank())}>
            <Icon name="plus" size={16} /> {t("Add Member")}
          </Btn>
        }
      />

      <DemoNote>{t("Member profiles start with sample placeholder data until actual Samiti member details are provided.")}</DemoNote>

      <FilterBar search={q} onSearch={setQ} placeholder={t("Search members or designations…")} />

      <TableWrap empty={list.length === 0} emptyTitle={t("No committee members found")}>
        <thead>
          <tr>
            <th className={thCls}>{t("Order")}</th>
            <th className={thCls}>{t("Member")}</th>
            <th className={thCls}>{t("Designation")}</th>
            <th className={thCls}>{t("Contact")}</th>
            <th className={thCls}>{t("Status")}</th>
            <th className={thCls}>{t("Actions")}</th>
          </tr>
        </thead>
        <tbody>
          {list.map((m) => (
            <tr key={m.id} className="hover:bg-secondary/30">
              <td className={tdCls + " font-semibold"}>{m.order}</td>
              <td className={tdCls}>
                <div className="flex items-center gap-3">
                  {m.photo ? (
                    <Img src={m.photo} alt={m.name} className="h-10 w-10 shrink-0 rounded-full" />
                  ) : (
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-xs font-bold text-gold">
                      {m.order}
                    </span>
                  )}
                  <div className="min-w-0">
                    <p className="font-semibold text-deep">{m.name}</p>
                    <p className="max-w-xs truncate text-xs text-muted-foreground">{tx(m.intro)}</p>
                  </div>
                </div>
              </td>
              <td className={tdCls + " font-medium text-earth"}>{tx(m.designation)}</td>
              <td className={tdCls + " text-xs text-muted-foreground"}>
                <p>{m.mobile}</p>
                <p>{m.email}</p>
              </td>
              <td className={tdCls}>
                <button type="button" onClick={() => patch("committee", m.id, { active: !m.active })}>
                  <StatusBadge status={m.active ? "active" : "inactive"} />
                </button>
              </td>
              <td className={tdCls}>
                <div className="flex gap-1.5">
                  <Btn size="sm" variant="soft" onClick={() => setEditing({ ...m })}>
                    <Icon name="edit" size={14} /> {t("Edit")}
                  </Btn>
                  <Btn size="sm" variant="ghost" onClick={() => del(m)}>
                    <Icon name="trash" size={14} className="text-destructive" />
                  </Btn>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </TableWrap>

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing?.id ? t("Edit Member") : t("Add Member")} wide>
        {editing && (
          <form onSubmit={save} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label={t("Member name")} required className="sm:col-span-2">
                <Input value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
              </Field>
              <Field label={t("Display order")}>
                <Input type="number" min={1} value={editing.order} onChange={(e) => setEditing({ ...editing, order: Number(e.target.value) || 1 })} />
              </Field>
            </div>
            <BiField label={t("Designation")} value={editing.designation} onChange={(v) => setEditing({ ...editing, designation: v })} required />
            <BiField label={t("Short introduction")} value={editing.intro} onChange={(v) => setEditing({ ...editing, intro: v })} multiline />
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label={t("Mobile number")}>
                <Input value={editing.mobile} onChange={(e) => setEditing({ ...editing, mobile: e.target.value })} />
              </Field>
              <Field label={t("Email")}>
                <Input type="email" value={editing.email} onChange={(e) => setEditing({ ...editing, email: e.target.value })} />
              </Field>
              <Field label={t("Status")}>
                <Select value={editing.active ? "1" : "0"} onChange={(e) => setEditing({ ...editing, active: e.target.value === "1" })}>
                  <option value="1">{t("Active")}</option>
                  <option value="0">{t("Inactive")}</option>
                </Select>
              </Field>
            </div>
            <div>
              <span className="mb-1.5 block text-sm font-semibold">{t("Photo")}</span>
              <ImageInput value={editing.photo} onChange={(photo) => setEditing({ ...editing, photo })} />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Btn variant="soft" onClick={() => setEditing(null)}>{t("Cancel")}</Btn>
              <Btn type="submit" variant="gold">{t("Save Member")}</Btn>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
