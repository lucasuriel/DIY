"use client";
/**
 * Component board: every token and shared component, on the light page and on the
 * Workshop stage. This is the reference for Task B; nothing here is a product screen.
 */
import { useState, type ReactNode } from "react";
import { Box } from "lucide-react";
import { ArrowRight, Hammer, Layers, Minus, Plus, RotateCcw, X, Home, BookOpen, Cpu, Play, Settings } from "lucide-react";
import { Button, IconButton, Card, Check, Input, Chip, Tag, Segmented, Progress, Range, Switch, Sheet, Toast, Kbd, TopNav, TabBar } from "../ui";

const COLOURS: [string, string, string][] = [
  ["Canvas", "--canvas", "#E6E6EA"],
  ["Page", "--page", "#F3F3F5"],
  ["Surface", "--surface", "#FFFFFF"],
  ["Raised", "--raised", "#FAFAFB"],
  ["Line", "--line", "#E4E4E8"],
  ["Line strong", "--line-strong", "#D4D4DA"],
  ["Text", "--text", "#0B0B0F"],
  ["Text 2", "--text-2", "#4A4A55"],
  ["Text 3", "--text-3", "#6B6B76"],
  ["Neon", "--neon", "#39FF14"],
  ["Neon light", "--neon-light", "#A8FF8F"],
  ["Neon deep", "--neon-deep", "#0F6B03"],
  ["Neon text", "--neon-text", "#147A05"],
  ["Neon subtle", "--neon-subtle", "#E9FFE3"],
  ["Danger", "--danger", "#D23F3F"],
];
const WS_COLOURS: [string, string][] = [
  ["Workshop 0", "#140E1C"],
  ["Workshop 1", "#0B0B0F"],
  ["Surface", "#1B1621"],
  ["Surface 2", "#241D2C"],
  ["Text", "#F6F6F8"],
  ["Text 2", "#B4B4BC"],
];

function TabBarSample() {
  const [tab, setTab] = useState("machines");
  return (
    <div className="board-tabbar" style={{ maxWidth: 390, border: "1px solid var(--line)", borderRadius: "var(--r-card)", overflow: "hidden" }}>
      <TabBar
        active={tab}
        onChange={setTab}
        tabs={[
          { id: "machines", label: "Machines", icon: <Box /> },
          { id: "learn", label: "Learn", icon: <BookOpen /> },
          { id: "build", label: "Build", icon: <Hammer /> },
          { id: "settings", label: "Settings", icon: <Settings /> },
        ]}
      />
    </div>
  );
}

function Section({ title, children, note }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "var(--s-4)" }}>
      <div>
        <h2 className="t-h3" style={{ fontSize: 28 }}>{title}</h2>
        {note && <p className="t-body" style={{ marginTop: 6 }}>{note}</p>}
      </div>
      {children}
    </section>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "var(--s-2)" }}>
      <p className="t-label">{label}</p>
      <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-start", gap: "var(--s-3)" }}>{children}</div>
    </div>
  );
}

/** One full set of components. Rendered twice: on the page, and inside the Workshop. */
function Kit() {
  const [seg, setSeg] = useState<"what" | "fails" | "build">("what");
  const [speed, setSpeed] = useState(1);
  const [chip, setChip] = useState(2);
  const [range, setRange] = useState(40);
  const [sw, setSw] = useState(true);
  const [card, setCard] = useState(1);
  return (
    <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "var(--s-6)" }}>
      <Row label="Buttons">
        <Button variant="primary"><Hammer /> Start building</Button>
        <Button variant="secondary">See the <span className="num">10</span> machines <ArrowRight /></Button>
        <Button variant="ghost">Open in sandbox <ArrowRight /></Button>
      </Row>
      <Row label="Small, and disabled with a reason">
        <Button variant="primary" size="sm"><Plus /> Assemble</Button>
        <Button variant="secondary" size="sm"><Minus /> Disassemble</Button>
        <Button variant="primary" disabled reason="Signups aren’t connected yet.">Waitlist opening soon</Button>
        <Button variant="secondary" disabled reason="Exports aren’t built yet.">See a sample export</Button>
      </Row>
      <Row label="Icon buttons (44px targets)">
        <IconButton label="Close"><X /></IconButton>
        <IconButton label="Reset" outline><RotateCcw /></IconButton>
        <IconButton label="Guide card" outline pressed><Layers /></IconButton>
      </Row>
      <Row label="Cards: rest, hover lifts 2px, selected">
        {[0, 1, 2].map((i) => (
          <Card key={i} interactive selected={card === i} onClick={() => setCard(i)} style={{ width: 200, maxWidth: "100%", padding: "var(--s-4)" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <span className="t-label num">{String(i + 1).padStart(2, "0")}</span>
              {card === i && <Check label="Selected" />}
            </div>
            <p style={{ margin: "var(--s-3) 0 0", fontWeight: 600 }}>{["Bioreactor", "3D printer", "Hero arm"][i]}</p>
            <p className="t-body" style={{ fontSize: 14 }}>Tap to select.</p>
          </Card>
        ))}
      </Row>
      <Row label="Input: rest, disabled">
        <div style={{ width: 280, maxWidth: "100%" }}><Input label="Your goal" placeholder="Control a robotic arm" /></div>
        <div style={{ width: 280, maxWidth: "100%" }}><Input label="Email address" placeholder="you@email.com" disabled /></div>
      </Row>
      <Row label="Chips: numbered, next, done, selected, label">
        {["Frame", "Engine", "Chain drive"].map((t, i) => (
          <Chip key={t} n={i + 1} selected={chip === i} next={i === 1 && chip !== 1} onClick={() => setChip(i)}>{t}</Chip>
        ))}
        <Chip done onClick={() => setChip(3)} selected={chip === 3}>Socket</Chip>
        <Tag>Coming soon</Tag>
      </Row>
      <Row label="Tabs and segmented controls">
        <div style={{ width: 360, maxWidth: "100%" }}>
          <Segmented role="tablist" label="Guide sections" value={seg} onChange={setSeg} options={[{ value: "what", label: "What it does" }, { value: "fails", label: "If it fails" }, { value: "build", label: "Assembly" }]} />
        </div>
        <div style={{ width: 200, maxWidth: "100%" }}>
          <Segmented label="Speed" value={speed} onChange={setSpeed} options={[0.5, 1, 2].map((s) => ({ value: s, label: <span className="num">{s}×</span> }))} />
        </div>
      </Row>
      <Row label="Progress, range, switch">
        <div style={{ width: 280, maxWidth: "100%", display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "var(--s-2)" }}>
          <Progress value={3} max={8} label="Assembly progress" />
          <span className="num t-label">3 / 8</span>
        </div>
        <div style={{ width: 240, maxWidth: "100%" }}>
          <Range label="Exploded view" value={range} onChange={setRange} />
          <span className="num t-label">{range}%</span>
        </div>
        <div style={{ width: 300, maxWidth: "100%" }}><Switch on={sw} onChange={setSw} label="Floor grid" hint="Shows the reference grid." /></div>
      </Row>
      <Row label="Kbd and type">
        <span style={{ display: "flex", gap: 4 }}><Kbd>W</Kbd><Kbd>A</Kbd><Kbd>S</Kbd><Kbd>D</Kbd></span>
        <span className="num">0–60 in 4.3 s · £12.00 · 3 / 8</span>
      </Row>
    </div>
  );
}

export default function Board() {
  const [toast, setToast] = useState(true);
  return (
    <main style={{ minHeight: "100vh", background: "var(--canvas)", padding: "clamp(16px, 4vw, 48px)" }}>
      <div
        style={{
          maxWidth: 1200,
          margin: "0 auto",
          display: "grid",
          // A grid column grows to fit its widest child unless capped, which pushed
          // the whole board 120px past a 320px screen.
          gridTemplateColumns: "minmax(0, 1fr)",
          gap: "var(--s-8)",
          padding: "clamp(24px, 5vw, 64px)",
          border: "1px solid var(--line)",
          borderRadius: "var(--r-frame)",
          background: "var(--page)",
        }}
      >
        <header>
          <p className="t-label">DIY design system · Task B</p>
          <h1 className="t-h1" style={{ marginTop: "var(--s-3)" }}>Component board</h1>
          <p className="t-lead" style={{ marginTop: "var(--s-4)", maxWidth: 560 }}>
            Every token and shared component, on the light page and on the Workshop stage. Restyle one here and every instance in the app follows.
          </p>
        </header>

        <Section title="Colour" note="Neon never appears as text or thin lines on light. Green text on light is Neon text (5:1).">
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: "var(--s-3)" }}>
            {COLOURS.map(([name, v, hex]) => (
              <div key={name} className="ui-card" style={{ overflow: "hidden", boxShadow: "none" }}>
                <div style={{ height: 64, background: `var(${v})`, borderBottom: "1px solid var(--line)" }} />
                <div style={{ padding: "var(--s-3)" }}>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>{name}</p>
                  <p className="num t-label">{hex}</p>
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))", gap: "var(--s-3)" }}>
            {WS_COLOURS.map(([name, hex]) => (
              <div key={name} className="ui-card" style={{ overflow: "hidden", boxShadow: "none" }}>
                <div style={{ height: 64, background: hex }} />
                <div style={{ padding: "var(--s-3)" }}>
                  <p style={{ margin: 0, fontSize: 14, fontWeight: 600 }}>{name}</p>
                  <p className="num t-label">{hex}</p>
                </div>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Type" note="Geist Medium headlines at −4% tracking. Geist for UI. Geist Mono for every number. Newsreader italic only for Ziji's big moments.">
          <div className="ui-card" style={{ padding: "var(--s-6)", display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "var(--s-4)" }}>
            <p className="t-h1">Headline 72</p>
            <p className="t-h2">Headline 56</p>
            <p className="t-h3">Headline 40</p>
            <p style={{ margin: 0, fontSize: 20 }}>UI 20 · The quick brown fox fits the hinge.</p>
            <p style={{ margin: 0, fontSize: 18 }}>UI 18 · The quick brown fox fits the hinge.</p>
            <p style={{ margin: 0, fontSize: 16 }}>UI 16 · The quick brown fox fits the hinge.</p>
            <p className="t-body">UI 15 body · The quick brown fox fits the hinge.</p>
            <p className="t-label">Label 12 · sentence case, never uppercase</p>
            <p className="num" style={{ margin: 0, fontSize: 16, overflowWrap: "anywhere" }}>Mono · 3 / 8 · 1,450 rpm · 0.2 mm · £12.00</p>
            <p className="t-ziji" style={{ margin: 0, fontSize: 32 }}>Measure twice. I&rsquo;ll hold the tape.</p>
          </div>
        </Section>

        <Section title="Space, radius, depth">
          <div style={{ display: "flex", flexWrap: "wrap", alignItems: "flex-end", gap: "var(--s-3)" }}>
            {[4, 8, 12, 16, 24, 32, 48, 64].map((n) => (
              <div key={n} style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: 6, justifyItems: "center" }}>
                <div style={{ width: n, height: n, background: "var(--neon)", borderRadius: 2 }} />
                <span className="num t-label">{n}</span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--s-4)" }}>
            {[["Chip", 12], ["Input", 14], ["Card", 20], ["Sheet", 24], ["Frame", 28], ["Pill", 999]].map(([name, r]) => (
              <div key={name as string} style={{ width: 120, height: 72, display: "grid", placeItems: "center", background: "var(--surface)", border: "1px solid var(--line)", borderRadius: r as number, boxShadow: "var(--shadow)" }}>
                <span className="t-label">{name} <span className="num">{r === 999 ? "full" : r}</span></span>
              </div>
            ))}
          </div>
        </Section>

        <Section title="Components on the page">
          <Kit />
        </Section>

        <Section title="Sheet and toast">
          <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--s-5)", alignItems: "flex-start" }}>
            <Sheet title="Lessons" meta="3 / 8 done" onClose={() => {}} style={{ width: 340, maxWidth: "100%", animation: "none" }}>
              <div style={{ padding: "var(--s-2)" }}>
                {[["Frame", true], ["Engine", true], ["Chain drive", false]].map(([t, done], i) => (
                  <button key={t as string} className={`ui-row ${i === 2 ? "is-selected" : ""}`}>
                    {done ? <span style={{ width: 36, display: "grid", placeItems: "center" }}><Check label="Done" /></span> : <span className="ui-row__icon num">{i + 1}</span>}
                    <span className="ui-row__text"><span className="ui-row__title">{t as string}</span><span className="ui-row__sub">Step {i + 1}</span></span>
                    {i === 2 && <Tag>Next</Tag>}
                  </button>
                ))}
              </div>
            </Sheet>
            <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr)", gap: "var(--s-3)" }}>
              {toast && <Toast>Saved. Your build is up to date.</Toast>}
              <Button variant="secondary" size="sm" onClick={() => setToast((t) => !t)}>{toast ? "Hide toast" : "Show toast"}</Button>
            </div>
          </div>
        </Section>

        <Section title="On the Workshop stage" note="The same components inside .ws. The tokens remap; no second set of components exists.">
          <div className="ws ws-stage" style={{ padding: "clamp(20px, 4vw, 48px)", borderRadius: "var(--r-sheet)" }}>
            <Kit />
            <div style={{ marginTop: "var(--s-6)", display: "flex", flexWrap: "wrap", gap: "var(--s-3)" }}>
              <span className="studio-hotspot">Front fork suspension</span>
              <span className="studio-hotspot">Chain drive</span>
            </div>
          </div>
        </Section>

        <Section title="Navigation" note="Top bar on desktop and tablet. Below 810px the links move to a bottom tab bar, with a neon dot under the active tab.">
          <div style={{ border: "1px solid var(--line)", borderRadius: "var(--r-card)", overflow: "hidden" }}>
            <TopNav
              links={[{ label: "Machines", href: "#machines" }, { label: "The method", href: "#method" }, { label: "Build it", href: "#bridge" }]}
              cta={{ label: "Start building", href: "#start" }}
            />
          </div>
          <TabBarSample />
        </Section>

        <Section title="Rail">
          <nav className="studio-rail" style={{ position: "relative", inset: "auto", width: 184 }} aria-label="Rail sample">
            {[["Machines", <Home key="h" />], ["Lessons", <BookOpen key="b" />], ["Components", <Cpu key="c" />], ["Player", <Play key="p" />], ["Settings", <Settings key="s" />]].map(([t, icon], i) => (
              <button key={t as string} className="studio-rail-item" aria-pressed={i === 1}>
                {icon}
                <span>{t as string}</span>
              </button>
            ))}
          </nav>
        </Section>
      </div>
    </main>
  );
}
