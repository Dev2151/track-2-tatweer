import { saveTheme, type ThemeName } from "../theme";

interface Props {
  onPick: (name: ThemeName) => void;
}

const OPTIONS: { name: ThemeName; cls: string; label: string; desc: string }[] = [
  {
    name: "neo",
    cls: "boot-neo",
    label: "Neo-brutalism",
    desc: "Thick black lines, hard shadows, paper white.",
  },
  {
    name: "pixel",
    cls: "boot-pixel",
    label: "Pixel art",
    desc: "Dark night sky, neon green and hot pink, blocky font.",
  },
  {
    name: "clay",
    cls: "boot-clay",
    label: "Clay sky",
    desc: "Soft sky blue, round white cards, calm and friendly.",
  },
];

export default function BootScreen({ onPick }: Props) {
  return (
    <div className="boot-screen" role="dialog" aria-modal="true" aria-labelledby="boot-title">
      <div className="card boot-card">
        <p className="kicker">Shawarma</p>
        <h1 id="boot-title" className="boot-title">
          Pick a style
        </h1>
        <p className="muted boot-sub">
          Three old looks for the same site. Pick one now. You can change it later
          with the style buttons at the top. This browser will remember your pick.
        </p>
        <div className="boot-row">
          {OPTIONS.map((o) => (
            <button
              key={o.name}
              type="button"
              className={`boot-option ${o.cls}`}
              onClick={() => {
                saveTheme(o.name);
                onPick(o.name);
              }}
            >
              <span className="boot-swatch" aria-hidden="true">
                <span className="row">
                  <i />
                  <i />
                  <i />
                </span>
                <span className="row">
                  <i />
                  <i />
                  <i />
                </span>
              </span>
              <span className="boot-name">{o.label}</span>
              <span className="boot-desc">{o.desc}</span>
            </button>
          ))}
        </div>
        <p className="muted boot-hint">
          Not sure?{" "}
          <button type="button" onClick={() => onPick("clay")}>
            Start with Clay sky
          </button>
        </p>
      </div>
    </div>
  );
}
