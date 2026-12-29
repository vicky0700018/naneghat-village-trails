import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from "react";
import { useT } from "@/lib/i18n";
import { FALLBACK_IMG, IMAGE_KEYS, img } from "@/lib/images";
import { isEmail, isMobile } from "@/lib/format";
import type { PayMethod, Person } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Marks a string as translatable (looked up later with t()). */
export const L = (s: string) => s;

/* ---------- Icons (inline SVG, no icon library) ---------- */
const ICONS = {
  menu: "M4 6h16M4 12h16M4 18h16",
  x: "M18 6 6 18M6 6l12 12",
  search: "M11 3a8 8 0 1 0 0 16 8 8 0 0 0 0-16zM21 21l-4.3-4.3",
  bell: "M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9M10.3 21a1.94 1.94 0 0 0 3.4 0",
  down: "m6 9 6 6 6-6",
  right: "m9 18 6-6-6-6",
  left: "m15 18-6-6 6-6",
  arrow: "M5 12h14M12 5l7 7-7 7",
  star: "M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z",
  pin: "M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0zM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  phone: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z",
  mail: "M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zM22 6l-10 7L2 6",
  clock: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 6v6l4 2",
  users: "M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75",
  user: "M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
  home: "M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM9 22V12h6v10",
  bed: "M2 4v16M2 8h18a2 2 0 0 1 2 2v10M2 17h20M6 8v9",
  food: "M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2M7 2v20M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3zm0 0v7",
  mountain: "m8 3 4 8 5-5 5 15H2L8 3z",
  image: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM8.5 10a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3zM21 15l-5-5L5 21",
  chart: "M12 20V10M18 20V4M6 20v-4",
  settings: "M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6",
  logout: "M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9",
  plus: "M12 5v14M5 12h14",
  minus: "M5 12h14",
  edit: "M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z",
  trash: "M3 6h18M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",
  check: "M20 6 9 17l-5-5",
  cart: "M9 22a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM20 22a1 1 0 1 0 0-2 1 1 0 0 0 0 2zM1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6",
  calendar: "M19 4H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zM16 2v4M8 2v4M3 10h18",
  card: "M3 5h18a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2zM1 10h22",
  globe: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z",
  instagram: "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5zM16 11.37a4 4 0 1 1-7.914 1.174A4 4 0 0 1 16 11.37zM17.5 6.5h.01",
  whatsapp: "M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z",
  facebook: "M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z",
  eye: "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  leaf: "M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10zM2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12",
  upload: "M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M17 8l-5-5-5 5M12 3v12",
  grid: "M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z",
  file: "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8zM14 2v6h6M16 13H8M16 17H8",
  compass: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM16.24 7.76l-2.12 6.36-6.36 2.12 2.12-6.36 6.36-2.12z",
  heart: "M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z",
  info: "M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20zM12 16v-4M12 8h.01",
  camera: "M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2zM12 17a4 4 0 1 0 0-8 4 4 0 0 0 0 8z",
} as const;
export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 18, className, fill }: { name: IconName; size?: number; className?: string | undefined; fill?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={fill ? 0 : 1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={cn("shrink-0", className)}
    >
      <path d={ICONS[name]} />
    </svg>
  );
}

/* ---------- Buttons ---------- */
type Variant = "primary" | "gold" | "outline" | "light" | "ghost" | "danger" | "soft";
type Size = "sm" | "md" | "lg";
const VARIANTS: Record<Variant, string> = {
  primary: "bg-primary text-primary-foreground shadow-soft hover:bg-deep hover:-translate-y-0.5",
  gold: "bg-gold text-night shadow-gold hover:brightness-105 hover:-translate-y-0.5",
  outline: "border border-primary/30 bg-card text-primary hover:bg-primary hover:text-primary-foreground",
  light: "border border-cream/60 text-cream hover:bg-cream hover:text-deep",
  ghost: "text-foreground hover:bg-secondary",
  soft: "bg-secondary text-secondary-foreground hover:bg-border",
  danger: "bg-destructive text-destructive-foreground hover:brightness-110",
};
const SIZES: Record<Size, string> = { sm: "h-9 px-4 text-sm", md: "h-11 px-6 text-sm", lg: "h-13 px-8 text-base" };
export const btn = (variant: Variant = "primary", size: Size = "md", extra?: string) =>
  cn(
    "inline-flex cursor-pointer items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition-all duration-200 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
    VARIANTS[variant],
    SIZES[size],
    extra,
  );
export function Btn({ variant, size, className, type, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }) {
  return <button type={type ?? "button"} className={btn(variant, size, className)} {...rest} />;
}

/* ---------- Form controls ---------- */
export const inputCls =
  "w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-sm text-foreground shadow-xs transition placeholder:text-muted-foreground/70 focus:border-gold focus:ring-3 focus:ring-gold/25 focus:outline-hidden disabled:opacity-60";
export const Input = ({ className, ...p }: InputHTMLAttributes<HTMLInputElement>) => <input className={cn(inputCls, className)} {...p} />;
export const Textarea = ({ className, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea rows={3} className={cn(inputCls, className)} {...p} />;
export const Select = ({ className, ...p }: SelectHTMLAttributes<HTMLSelectElement>) => <select className={cn(inputCls, "pr-8", className)} {...p} />;

export function Field({ label, error, hint, required, children, className }: { label: string; error?: string | undefined; hint?: string | undefined; required?: boolean | undefined; children: ReactNode; className?: string | undefined }) {
  return (
    <label className={cn("block", className)}>
      <span className="mb-1.5 block text-sm font-semibold text-foreground">
        {label}
        {required && <span className="text-destructive"> *</span>}
      </span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-muted-foreground">{hint}</span>}
      {error && (
        <span role="alert" className="mt-1 block text-xs font-medium text-destructive">
          {error}
        </span>
      )}
    </label>
  );
}

/* ---------- Badges ---------- */
const TONE: Record<string, string> = {
  pending: "bg-warning/18 text-earth",
  confirmed: "bg-success/15 text-success",
  approved: "bg-success/15 text-success",
  accepted: "bg-success/15 text-success",
  paid: "bg-success/15 text-success",
  delivered: "bg-success/15 text-success",
  completed: "bg-primary/12 text-primary",
  active: "bg-success/15 text-success",
  available: "bg-success/15 text-success",
  preparing: "bg-info/15 text-info",
  ready: "bg-info/15 text-info",
  "refund-pending": "bg-info/15 text-info",
  rejected: "bg-destructive/12 text-destructive",
  cancelled: "bg-destructive/12 text-destructive",
  inactive: "bg-muted text-muted-foreground",
  unavailable: "bg-destructive/12 text-destructive",
  refunded: "bg-muted text-muted-foreground",
};
export const STATUS_LABEL: Record<string, string> = {
  pending: L("Pending"),
  confirmed: L("Confirmed"),
  approved: L("Approved"),
  accepted: L("Accepted"),
  paid: L("Paid"),
  delivered: L("Delivered"),
  completed: L("Completed"),
  active: L("Active"),
  available: L("Available"),
  preparing: L("Preparing"),
  ready: L("Ready"),
  "refund-pending": L("Refund pending"),
  rejected: L("Rejected"),
  cancelled: L("Cancelled"),
  inactive: L("Inactive"),
  unavailable: L("Unavailable"),
  refunded: L("Refunded"),
  cash: L("Cash"),
  upi: L("UPI"),
  online: L("Online"),
  pickup: L("Pickup"),
  delivery: L("Delivery"),
  easy: L("Easy"),
  moderate: L("Moderate"),
  hard: L("Hard"),
};
export function Badge({ children, className }: { children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap", className)}>{children}</span>;
}
export function StatusBadge({ status }: { status: string }) {
  const { t } = useT();
  return <Badge className={TONE[status] ?? "bg-muted text-muted-foreground"}>{t(STATUS_LABEL[status] ?? status)}</Badge>;
}

export function Stars({ value, size = 14, showValue = true }: { value: number; size?: number; showValue?: boolean }) {
  const { t } = useT();
  if (!value) return <span className="text-xs text-muted-foreground">{t("New")}</span>;
  return (
    <span className="inline-flex items-center gap-1 text-gold" aria-label={`${value} / 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Icon key={i} name="star" size={size} fill className={i <= Math.round(value) ? "" : "text-border"} />
      ))}
      {showValue && <span className="ml-0.5 text-xs font-semibold text-foreground">{value.toFixed(1)}</span>}
    </span>
  );
}

/* ---------- Images ---------- */
export function Img({ src, alt, className, eager }: { src: string | undefined; alt: string; className?: string; eager?: boolean }) {
  const [bad, setBad] = useState(false);
  const ref = useRef<HTMLImageElement>(null);
  useEffect(() => {
    setBad(false);
  }, [src]);
  useEffect(() => {
    const el = ref.current;
    if (el && el.complete && el.naturalWidth === 0) setBad(true);
  }, [src]);
  return (
    <img
      ref={ref}
      src={bad ? FALLBACK_IMG : img(src)}
      alt={alt}
      loading={eager ? "eager" : "lazy"}
      fetchPriority={eager ? "high" : "auto"}
      decoding="async"
      onError={() => setBad(true)}
      className={cn("object-cover", className)}
    />
  );
}

/** Shrinks a chosen photo so it fits in browser storage, and returns it as a data URL. */
export function fileToDataUrl(file: File, max = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("read"));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error("decode"));
      image.onload = () => {
        const scale = Math.min(1, max / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);
        const ctx = canvas.getContext("2d");
        if (!ctx) return reject(new Error("canvas"));
        ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function ImageAdder({ onAdd, compact }: { onAdd: (v: string) => void; compact?: boolean }) {
  const { t } = useT();
  const [url, setUrl] = useState("");
  const [err, setErr] = useState("");
  return (
    <div className="space-y-2">
      <div className={cn("grid gap-2", compact ? "" : "sm:grid-cols-2")}>
        <label className={btn("soft", "sm", "relative w-full")}>
          <Icon name="upload" size={15} />
          {t("Upload photo")}
          <input
            type="file"
            accept="image/*"
            className="absolute inset-0 cursor-pointer opacity-0"
            onChange={async (e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              if (!file.type.startsWith("image/")) return setErr(t("Please choose an image file."));
              try {
                onAdd(await fileToDataUrl(file));
                setErr("");
              } catch {
                setErr(t("This photo could not be read. Try another one."));
              }
            }}
          />
        </label>
        <Select
          value=""
          aria-label={t("Choose from photo library")}
          onChange={(e) => {
            if (e.target.value) onAdd("img:" + e.target.value);
          }}
          className="h-9 py-0"
        >
          <option value="">{t("Choose from photo library")}</option>
          {IMAGE_KEYS.map((k) => (
            <option key={k} value={k}>
              {k}
            </option>
          ))}
        </Select>
      </div>
      <div className="flex gap-2">
        <Input value={url} onChange={(e) => setUrl(e.target.value)} placeholder={t("or paste an image link (https://…)")} className="h-9 py-0" />
        <Btn
          variant="soft"
          size="sm"
          onClick={() => {
            if (!/^https:\/\/\S+$/.test(url.trim())) return setErr(t("Enter a link that starts with https://"));
            onAdd(url.trim());
            setUrl("");
            setErr("");
          }}
        >
          {t("Add")}
        </Btn>
      </div>
      {err && <p className="text-xs font-medium text-destructive">{err}</p>}
    </div>
  );
}

export function ImageInput({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const { t } = useT();
  return (
    <div className="grid gap-3 sm:grid-cols-[7rem_minmax(0,1fr)]">
      <div className="relative h-24 w-28 overflow-hidden rounded-xl border bg-secondary">
        <Img src={value} alt={t("Preview")} className="h-full w-full" />
        {value && (
          <button type="button" onClick={() => onChange("")} aria-label={t("Remove photo")} className="absolute top-1 right-1 grid h-6 w-6 place-items-center rounded-full bg-night/70 text-cream">
            <Icon name="x" size={12} />
          </button>
        )}
      </div>
      <ImageAdder onAdd={onChange} compact />
    </div>
  );
}

export function ImagesInput({ value, onChange }: { value: string[]; onChange: (v: string[]) => void }) {
  const { t } = useT();
  return (
    <div className="space-y-3">
      {value.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {value.map((v, i) => (
            <div key={i} className="relative h-20 w-24 overflow-hidden rounded-xl border bg-secondary">
              <Img src={v} alt={t("Preview")} className="h-full w-full" />
              <button type="button" onClick={() => onChange(value.filter((_, j) => j !== i))} aria-label={t("Remove photo")} className="absolute top-1 right-1 grid h-6 w-6 place-items-center rounded-full bg-night/70 text-cream">
                <Icon name="x" size={12} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-muted-foreground">{t("No photos added yet.")}</p>
      )}
      <ImageAdder onAdd={(v) => onChange([...value, v])} />
    </div>
  );
}

/* ---------- Empty state ---------- */
export function Empty({ icon = "compass", title, text, children }: { icon?: IconName; title: string; text?: string; children?: ReactNode }) {
  return (
    <div className="rounded-3xl border border-dashed bg-card/60 px-6 py-14 text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-secondary text-primary">
        <Icon name={icon} size={24} />
      </div>
      <h3 className="mt-4 text-lg font-semibold">{title}</h3>
      {text && <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">{text}</p>}
      {children && <div className="mt-5 flex justify-center gap-3">{children}</div>}
    </div>
  );
}

/* ---------- Modal ---------- */
export function Modal({ open, onClose, title, children, footer, wide }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode; wide?: boolean }) {
  const { t } = useT();
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-night/60 p-0 backdrop-blur-sm sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className={cn("animate-pop flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-card shadow-lift sm:rounded-3xl", wide ? "sm:max-w-3xl" : "sm:max-w-lg")}>
        <div className="flex items-center justify-between gap-4 border-b px-5 py-4">
          <h2 className="min-w-0 truncate text-lg font-semibold">{title}</h2>
          <button type="button" onClick={onClose} aria-label={t("Close")} className="grid h-9 w-9 shrink-0 place-items-center rounded-full hover:bg-secondary">
            <Icon name="x" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-5">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t bg-background/60 px-5 py-3.5">{footer}</div>}
      </div>
    </div>
  );
}

/* ---------- Toasts ---------- */
type Toast = { id: number; kind: "success" | "error" | "info"; msg: string };
let toasts: Toast[] = [];
const NO_TOASTS: Toast[] = [];
const toastSubs = new Set<() => void>();
let toastSeq = 0;
const emitToasts = () => toastSubs.forEach((f) => f());
function push(kind: Toast["kind"], msg: string) {
  const id = ++toastSeq;
  toasts = [...toasts, { id, kind, msg }];
  emitToasts();
  window.setTimeout(() => {
    toasts = toasts.filter((x) => x.id !== id);
    emitToasts();
  }, 4200);
}
export const toast = {
  success: (m: string) => push("success", m),
  error: (m: string) => push("error", m),
  info: (m: string) => push("info", m),
};
export function ToastHost() {
  const list = useSyncExternalStore(
    (f) => {
      toastSubs.add(f);
      return () => toastSubs.delete(f);
    },
    () => toasts,
    () => NO_TOASTS,
  );
  return (
    <div aria-live="polite" className="pointer-events-none fixed inset-x-0 top-4 z-[90] flex flex-col items-center gap-2 px-4">
      {list.map((x) => (
        <div
          key={x.id}
          role="status"
          className={cn(
            "animate-pop pointer-events-auto flex max-w-md items-start gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium shadow-lift",
            x.kind === "success" && "bg-deep text-cream",
            x.kind === "error" && "bg-destructive text-destructive-foreground",
            x.kind === "info" && "bg-card text-foreground ring-1 ring-border",
          )}
        >
          <Icon name={x.kind === "success" ? "check" : "info"} className={x.kind === "success" ? "text-gold" : ""} />
          <span>{x.msg}</span>
        </div>
      ))}
    </div>
  );
}

/* ---------- Confirm dialog ---------- */
type Ask = { title: string; message: string; confirmLabel?: string; danger?: boolean; resolve: (ok: boolean) => void };
let ask: Ask | null = null;
const askSubs = new Set<() => void>();
export function confirmAsk(opts: Omit<Ask, "resolve">): Promise<boolean> {
  return new Promise((resolve) => {
    ask = { ...opts, resolve };
    askSubs.forEach((f) => f());
  });
}
export function ConfirmHost() {
  const { t } = useT();
  const cur = useSyncExternalStore(
    (f) => {
      askSubs.add(f);
      return () => askSubs.delete(f);
    },
    () => ask,
    () => null,
  );
  const done = (ok: boolean) => {
    cur?.resolve(ok);
    ask = null;
    askSubs.forEach((f) => f());
  };
  return (
    <Modal
      open={!!cur}
      onClose={() => done(false)}
      title={cur?.title ?? ""}
      footer={
        <>
          <Btn variant="soft" size="sm" onClick={() => done(false)}>
            {t("Cancel")}
          </Btn>
          <Btn variant={cur?.danger ? "danger" : "primary"} size="sm" onClick={() => done(true)}>
            {cur?.confirmLabel ?? t("Confirm")}
          </Btn>
        </>
      }
    >
      <p className="text-sm text-muted-foreground">{cur?.message}</p>
    </Modal>
  );
}

/* ---------- Shared form pieces ---------- */
export type Errors = Record<string, string>;
export function personErrors(p: Person, t: (s: string) => string): Errors {
  const e: Errors = {};
  if (p.name.trim().length < 2) e["name"] = t("Please enter your full name.");
  if (!isMobile(p.mobile)) e["mobile"] = t("Enter a valid 10-digit mobile number.");
  if (!isEmail(p.email)) e["email"] = t("Enter a valid email address.");
  return e;
}
export function PersonFields({ value, onChange, errors }: { value: Person; onChange: (p: Person) => void; errors: Errors }) {
  const { t } = useT();
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label={t("Full name")} required error={errors["name"]} className="sm:col-span-2">
        <Input value={value.name} onChange={(e) => onChange({ ...value, name: e.target.value })} autoComplete="name" />
      </Field>
      <Field label={t("Mobile number")} required error={errors["mobile"]}>
        <Input value={value.mobile} onChange={(e) => onChange({ ...value, mobile: e.target.value })} inputMode="tel" autoComplete="tel" placeholder="98XXXXXXXX" />
      </Field>
      <Field label={t("Email")} required error={errors["email"]}>
        <Input type="email" value={value.email} onChange={(e) => onChange({ ...value, email: e.target.value })} autoComplete="email" />
      </Field>
    </div>
  );
}

const PAY: { id: PayMethod; label: string; note: string; icon: IconName }[] = [
  { id: "cash", label: L("Cash"), note: L("Pay in cash on arrival or pickup."), icon: "home" },
  { id: "upi", label: L("UPI"), note: L("Simulated UPI payment — no money is collected."), icon: "phone" },
  { id: "online", label: L("Online"), note: L("Simulated card / net-banking payment."), icon: "card" },
];
export function PaymentPicker({ value, onChange }: { value: PayMethod; onChange: (m: PayMethod) => void }) {
  const { t } = useT();
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-semibold">{t("Payment method")}</legend>
      <div className="grid gap-2 sm:grid-cols-3">
        {PAY.map((p) => (
          <label key={p.id} className={cn("flex cursor-pointer items-start gap-2.5 rounded-2xl border p-3 transition", value === p.id ? "border-gold bg-gold/10 ring-2 ring-gold/30" : "bg-card hover:border-primary/40")}>
            <input type="radio" name="pay" className="mt-1 accent-(--forest)" checked={value === p.id} onChange={() => onChange(p.id)} />
            <span>
              <span className="flex items-center gap-1.5 text-sm font-semibold">
                <Icon name={p.icon} size={15} /> {t(p.label)}
              </span>
              <span className="mt-0.5 block text-xs text-muted-foreground">{t(p.note)}</span>
            </span>
          </label>
        ))}
      </div>
      <p className="mt-2 flex items-center gap-1.5 rounded-xl bg-info/10 px-3 py-2 text-xs font-medium text-info">
        <Icon name="info" size={14} />
        {t("Demo only: all payments on this site are simulated. No real payment gateway is connected.")}
      </p>
    </fieldset>
  );
}

export function DemoNote({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-xl bg-warning/15 px-3 py-2 text-xs font-medium text-earth">
      <Icon name="info" size={14} className="mt-0.5" />
      <span>{children}</span>
    </p>
  );
}
