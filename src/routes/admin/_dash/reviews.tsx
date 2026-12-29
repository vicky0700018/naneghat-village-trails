import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Btn, Icon, Select, Stars, StatusBadge, confirmAsk, toast } from "@/components/kit";
import { FilterBar, PageHead, TableWrap, tdCls, thCls } from "@/components/dash/DashUi";
import { fmtDate } from "@/lib/format";
import { useT } from "@/lib/i18n";
import { noindex } from "@/lib/seo";
import { patch, remove, useDb } from "@/lib/store";
import type { Review } from "@/lib/types";

export const Route = createFileRoute("/admin/_dash/reviews")({
  head: () => noindex("Review Management"),
  component: AdminReviews,
});

function AdminReviews() {
  const { t, tx, lang } = useT();
  const db = useDb();
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const list = db.reviews
    .filter((r) => statusFilter === "all" || r.status === statusFilter)
    .filter((r) => `${r.name} ${r.place} ${r.text.en} ${r.text.mr}`.toLowerCase().includes(q.trim().toLowerCase()))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const del = async (r: Review) => {
    if (
      await confirmAsk({
        title: t("Delete review?"),
        message: `${r.name} — ${tx(r.text).slice(0, 80)}`,
        confirmLabel: t("Delete"),
        danger: true,
      })
    ) {
      remove("reviews", r.id);
      toast.info(t("Review deleted"));
    }
  };

  return (
    <div>
      <PageHead
        title={t("Review Management")}
        subtitle={t("Approve visitor reviews, feature testimonials on the homepage, or remove inappropriate posts.")}
      />

      <FilterBar search={q} onSearch={setQ} placeholder={t("Search reviews…")}>
        <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-auto">
          <option value="all">{t("All statuses")}</option>
          <option value="pending">{t("Pending")}</option>
          <option value="approved">{t("Approved")}</option>
          <option value="rejected">{t("Rejected")}</option>
        </Select>
      </FilterBar>

      <TableWrap empty={list.length === 0} emptyTitle={t("No reviews found")}>
        <thead>
          <tr>
            <th className={thCls}>{t("Guest")}</th>
            <th className={thCls}>{t("Rating")}</th>
            <th className={thCls}>{t("Review")}</th>
            <th className={thCls}>{t("Featured")}</th>
            <th className={thCls}>{t("Status")}</th>
            <th className={thCls}>{t("Actions")}</th>
          </tr>
        </thead>
        <tbody>
          {list.map((r) => (
            <tr key={r.id} className="hover:bg-secondary/30">
              <td className={tdCls}>
                <p className="font-semibold text-deep">{r.name}</p>
                <p className="text-xs text-muted-foreground">{r.place} · {fmtDate(r.createdAt, lang)}</p>
              </td>
              <td className={tdCls}><Stars value={r.rating} /></td>
              <td className={tdCls + " max-w-md text-xs text-muted-foreground"}>{tx(r.text)}</td>
              <td className={tdCls}>
                <Btn
                  size="sm"
                  variant={r.featured ? "gold" : "soft"}
                  onClick={() => {
                    patch("reviews", r.id, { featured: !r.featured });
                    toast.success(r.featured ? t("Removed from featured") : t("Marked as featured"));
                  }}
                >
                  <Icon name="star" size={13} fill={r.featured} /> {r.featured ? t("Featured") : t("Feature")}
                </Btn>
              </td>
              <td className={tdCls}><StatusBadge status={r.status} /></td>
              <td className={tdCls}>
                <div className="flex flex-wrap gap-1.5">
                  {r.status !== "approved" && (
                    <Btn size="sm" variant="primary" onClick={() => { patch("reviews", r.id, { status: "approved" }); toast.success(t("Review approved")); }}>
                      {t("Approve")}
                    </Btn>
                  )}
                  {r.status !== "rejected" && (
                    <Btn size="sm" variant="soft" onClick={() => { patch("reviews", r.id, { status: "rejected" }); toast.info(t("Review rejected")); }}>
                      {t("Reject")}
                    </Btn>
                  )}
                  <Btn size="sm" variant="ghost" onClick={() => del(r)}>
                    <Icon name="trash" size={14} className="text-destructive" />
                  </Btn>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </TableWrap>
    </div>
  );
}
