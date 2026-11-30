"use client";
/**
 * DIY shared components. Every screen builds from these, so restyling one restyles
 * every instance. Styles live in ui.css and read the tokens declared there.
 *
 * Rules these enforce (master prompt, sections 3, 5 and 9):
 *   - one neon primary action per screen; secondary and ghost for everything else
 *   - nothing is silently disabled: pass `reason` and it is shown beside the control
 *   - selected = Neon Subtle fill, Neon Text border, and a check
 *   - 44px minimum targets
 */
import { useId, useState, type ReactNode, type ButtonHTMLAttributes, type InputHTMLAttributes } from "react";
import { Check as CheckIcon, X } from "lucide-react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");

/* ------------------------------------------------------------------ */
/* Button                                                              */
/* ------------------------------------------------------------------ */

type ButtonProps = {
  variant?: "primary" | "secondary" | "ghost";
  size?: "md" | "sm";
  block?: boolean;
  /** goes somewhere: renders a link */
  href?: string;
  /** why it is disabled. Required in spirit: a control is never silently disabled. */
  reason?: string;
  children: ReactNode;
} & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">;

export function Button({ variant = "secondary", size = "md", block, href, reason, disabled, className, children, ...rest }: ButtonProps) {
  const reasonId = useId();
  const cls = cx("ui-btn", `ui-btn--${variant}`, size === "sm" && "ui-btn--sm", block && "ui-btn--block", className);
  const describedBy = disabled && reason ? reasonId : undefined;

  const control = href && !disabled ? (
    <a className={cls} href={href}>{children}</a>
  ) : (
    <button
      type="button"
      className={cls}
      // aria-disabled rather than disabled when there is a reason, so the button
      // stays focusable and a screen reader can reach the explanation
      disabled={disabled && !reason}
      aria-disabled={disabled && reason ? true : undefined}
      aria-describedby={describedBy}
      {...rest}
      onClick={disabled ? undefined : rest.onClick}
    >
      {children}
    </button>
  );

  if (!(disabled && reason)) return control;
  return (
    <span className={cx("ui-btn-wrap", block && "ui-btn-wrap--block")} style={{ display: block ? "block" : "inline-block" }}>
      {control}
      <span id={reasonId} className="ui-reason">{reason}</span>
    </span>
  );
}

export function IconButton({ label, pressed, outline, className, children, ...rest }: { label: string; pressed?: boolean; outline?: boolean; children: ReactNode } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">) {
  return (
    <button type="button" aria-label={label} title={label} aria-pressed={pressed} className={cx("ui-icon-btn", outline && "ui-icon-btn--outline", className)} {...rest}>
      {children}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Card, check                                                         */
/* ------------------------------------------------------------------ */

export function Card({ as: Tag = "div", interactive, selected, className, children, ...rest }: { as?: "div" | "article" | "li" | "section" | "aside"; interactive?: boolean; selected?: boolean; className?: string; children: ReactNode } & React.HTMLAttributes<HTMLElement>) {
  return (
    <Tag className={cx("ui-card", interactive && "ui-card--interactive", selected && "is-selected", className)} {...rest}>
      {children}
    </Tag>
  );
}

/** The ✓ used for selected and done. Draws in over 220ms. */
export function Check({ label }: { label?: string }) {
  return (
    <span className="ui-check" role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      <CheckIcon />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Input                                                               */
/* ------------------------------------------------------------------ */

export function Input({ label, hideLabel, className, ...rest }: { label: string; hideLabel?: boolean } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <span style={{ display: "grid", gap: "var(--s-2)", flex: 1, minWidth: 0 }}>
      <label htmlFor={id} className={hideLabel ? "sr-only" : "t-label"}>{label}</label>
      <input id={id} className={cx("ui-input", className)} {...rest} />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* Chip                                                                */
/* ------------------------------------------------------------------ */

export function Chip({ selected, next, done, n, className, children, ...rest }: { selected?: boolean; next?: boolean; done?: boolean; n?: number; children: ReactNode } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children">) {
  return (
    <button type="button" aria-pressed={selected} className={cx("ui-chip", next && !selected && "is-next", className)} {...rest}>
      {done ? <Check /> : n !== undefined ? <span className="ui-chip__n">{n}</span> : null}
      {children}
    </button>
  );
}

/** A non-interactive label chip, e.g. "Coming soon". */
export function Tag({ children }: { children: ReactNode }) {
  return <span className="ui-chip ui-chip--static">{children}</span>;
}

/* ------------------------------------------------------------------ */
/* Segmented control / tabs                                            */
/* ------------------------------------------------------------------ */

export function Segmented<T extends string | number>({ options, value, onChange, label, role = "radiogroup", className }: {
  options: { value: T; label: ReactNode }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
  /** "tablist" when the options switch panels, "radiogroup" when they pick a value */
  role?: "tablist" | "radiogroup";
  className?: string;
}) {
  const i = Math.max(0, options.findIndex((o) => o.value === value));
  const n = options.length;
  return (
    <div className={cx("ui-seg", className)} role={role} aria-label={label}>
      <span
        className="ui-seg__pill"
        aria-hidden
        style={{ width: `calc((100% - 8px) / ${n})`, transform: `translateX(calc(${i} * 100%))` }}
      />
      {options.map((o) => {
        const on = o.value === value;
        return (
          <button
            key={String(o.value)}
            type="button"
            role={role === "tablist" ? "tab" : "radio"}
            aria-selected={role === "tablist" ? on : undefined}
            aria-checked={role === "radiogroup" ? on : undefined}
            aria-pressed={undefined}
            className="ui-seg__opt"
            style={on ? { color: "#0b0b0f" } : undefined}
            onClick={() => onChange(o.value)}
          >
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Progress and range                                                  */
/* ------------------------------------------------------------------ */

export function Progress({ value, max, label, className }: { value: number; max: number; label: string; className?: string }) {
  const pct = max > 0 ? Math.min(100, Math.max(0, (value / max) * 100)) : 0;
  return (
    <div className={cx("ui-progress", className)} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max} aria-label={label}>
      <div className="ui-progress__fill" style={{ width: `${pct}%` }} />
    </div>
  );
}

export function Range({ value, onChange, label, min = 0, max = 100, id }: { value: number; onChange: (v: number) => void; label: string; min?: number; max?: number; id?: string }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <input
      id={id}
      type="range"
      className="ui-range"
      min={min}
      max={max}
      value={value}
      aria-label={label}
      onChange={(e) => onChange(Number(e.target.value))}
      style={{ ["--pct" as string]: `${pct}%` }}
    />
  );
}

/* ------------------------------------------------------------------ */
/* Switch                                                              */
/* ------------------------------------------------------------------ */

export function Switch({ on, onChange, label, hint }: { on: boolean; onChange: (v: boolean) => void; label: string; hint?: string }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="ui-row">
      <span className="ui-row__text">
        <span className="ui-row__title">{label}</span>
        {hint && <span className="ui-row__sub" style={{ whiteSpace: "normal" }}>{hint}</span>}
      </span>
      <span className="ui-switch" aria-hidden />
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* Sheet, toast, kbd                                                   */
/* ------------------------------------------------------------------ */

export function Sheet({ title, meta, onClose, className, style, children }: { title: string; meta?: ReactNode; onClose?: () => void; className?: string; style?: React.CSSProperties; children: ReactNode }) {
  return (
    <section aria-label={title} className={cx("ui-sheet", className)} style={style}>
      <div className="ui-sheet__head">
        <h2 className="ui-sheet__title">{title}</h2>
        {meta && <span className="num t-label">{meta}</span>}
        {onClose && (
          <IconButton label={`Close ${title}`} onClick={onClose}>
            <X />
          </IconButton>
        )}
      </div>
      {children}
    </section>
  );
}

export function Toast({ children }: { children: ReactNode }) {
  return <div className="ui-toast" role="status">{children}</div>;
}

export function Kbd({ children }: { children: ReactNode }) {
  return <kbd className="ui-kbd">{children}</kbd>;
}

/* ------------------------------------------------------------------ */
/* Decorative object                                                   */
/* ------------------------------------------------------------------ */

/**
 * Something to look at, never to operate. It is aria-hidden and not focusable;
 * tapping it squishes it (0.9 -> 1.04 -> 1) and does nothing else.
 */
export function Deco({ className, style, children }: { className?: string; style?: React.CSSProperties; children: ReactNode }) {
  const [squish, setSquish] = useState(0);
  return (
    <div
      aria-hidden
      className={cx("ui-deco", squish > 0 && "is-squish", className)}
      style={style}
      key={squish}
      onPointerDown={() => setSquish((s) => s + 1)}
    >
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Navigation                                                          */
/* ------------------------------------------------------------------ */

type NavLink = { label: string; href: string };

/**
 * Top bar: white, 1px Line, the DIY wordmark, links in Text 2 and one small neon
 * pill. Every link is a 44px target even though it reads as plain text. Below
 * 810px the links move to the bottom TabBar and only the wordmark and pill stay.
 */
export function TopNav({ links, cta, home = "/" }: { links: NavLink[]; cta?: { label: string; href?: string; onClick?: () => void }; home?: string }) {
  return (
    <header className="ui-nav">
      <div className="ui-nav__in">
        <a className="ui-nav__brand" href={home} aria-label="DIY, home">DIY</a>
        <nav className="ui-nav__links" aria-label="Main">
          {links.map((l) => (
            <a key={l.href} className="ui-nav__link" href={l.href}>{l.label}</a>
          ))}
        </nav>
        {cta && (
          <Button variant="primary" size="sm" href={cta.href} onClick={cta.onClick} className="ui-nav__cta">
            {cta.label}
          </Button>
        )}
      </div>
    </header>
  );
}

/** Phone bottom tab bar: icon over label, with a neon dot under the active tab. */
export function TabBar({ tabs, active, onChange }: { tabs: { id: string; label: string; icon: ReactNode }[]; active: string; onChange: (id: string) => void }) {
  return (
    <nav className="ui-tabbar" aria-label="Sections">
      {tabs.map((t) => (
        <button
          key={t.id}
          type="button"
          className="ui-tabbar__tab"
          aria-current={t.id === active ? "page" : undefined}
          onClick={() => onChange(t.id)}
        >
          {t.icon}
          <span>{t.label}</span>
        </button>
      ))}
    </nav>
  );
}
