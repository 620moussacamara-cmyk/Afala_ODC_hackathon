import { useEffect, useRef, useState } from "react";

type Screen = "home" | "worlds" | "record" | "validate" | "leaderboard" | "profile";
type ExperienceMode = "decouverte" | "equilibre" | "immersion";
type GuideId = "aissatou" | "mamadou" | "mmah";
const languages = ["Soussou", "Pular", "Malinké", "Kissi"] as const;
type Language = (typeof languages)[number];
type LocalTake = { url: string; language: Language; phrase: string };
const panel = "rounded-3xl border border-slate-200 bg-white";
const titleStyle = "font-display text-3xl font-bold tracking-tight text-brand-blue sm:text-4xl";
const labelStyle = "text-sm font-bold text-brand-blue";
const subtle = "text-sm leading-relaxed text-slate-600";
const demoMode = new URLSearchParams(window.location.search).get("mode") !== "reel";
const missionTotal = 10;
type Mission = readonly [label: string, image: string, description?: string];
const missionPath = (file: string) => `/mission-scenes/${file}.webp`;
const missions: Record<string, readonly Mission[]> = {
  "01": [
    ["Bonjour !", missionPath("bonjour"), "Un jeune homme salue en levant la main."],
    ["Comment vas-tu ?", missionPath("salutation-02"), "Un homme tend la main, le visage attentif."],
    ["Je vais bien, merci.", missionPath("salutation-03"), "Une femme sourit, la main sur le cœur."],
    ["Bienvenue !", missionPath("salutation-04"), "Un homme accueille les bras ouverts."],
    ["Enchanté de te rencontrer.", missionPath("salutation-05"), "Deux personnes se serrent la main."],
    ["Bonjour à toute la famille !", missionPath("salutation-06"), "Une femme salue une famille."],
    ["Merci pour ton accueil.", missionPath("salutation-07"), "Un homme incline la tête, la main sur le cœur."],
    ["Bonne soirée !", missionPath("salutation-08"), "Une femme salue à la lumière du soir."],
    ["À demain !", missionPath("salutation-09"), "Un garçon sourit et lève un doigt."],
    ["Au revoir, prends soin de toi.", missionPath("salutation-10"), "Une femme fait un signe d’au revoir."],
  ],
  "02": [
    ["Une mangue", "/mission-mangue.webp"], ["Des tomates", "/mission-tomates.webp"],
    ["Un ananas", missionPath("ananas")], ["Une papaye", missionPath("papaye")],
    ["Des bananes", missionPath("bananes")], ["Une orange", missionPath("orange")],
    ["Du gombo", missionPath("gombo")], ["Une aubergine", missionPath("aubergine")],
    ["Un piment", missionPath("piment")], ["Des arachides", missionPath("arachides")],
  ],
  "03": [
    ["Une carafe", "/mission-carafe.webp"], ["Un verre", missionPath("verre")],
    ["Une cuillère", missionPath("cuillere")], ["Un bol", missionPath("bol")],
    ["Une assiette", missionPath("assiette")], ["Un mortier et son pilon", missionPath("mortier")],
    ["Une marmite", missionPath("marmite")], ["Un balai", missionPath("balai")],
    ["Un panier", missionPath("panier")], ["Une natte", missionPath("natte")],
  ],
  "04": [
    ["Une feuille", "/mission-feuille.webp"], ["Une pierre", missionPath("pierre")],
    ["Une fleur", missionPath("fleur")], ["Un arbre", missionPath("arbre")],
    ["Une rivière", missionPath("riviere")], ["Une cascade", missionPath("cascade")],
    ["Une colline", missionPath("colline")], ["Un nuage de pluie", missionPath("nuage")],
    ["Des gouttes de pluie", missionPath("pluie")], ["De jeunes pousses", missionPath("pousses")],
  ],
};
const rewardOffers = [
  { id: "bonus", title: "Bonus téléphonique Orange", value: "5 000 GNF", cost: 100, icon: "signal" },
  { id: "internet", title: "Pass Internet Orange", value: "500 Mo", cost: 100, icon: "volume" },
] as const;
type RewardId = (typeof rewardOffers)[number]["id"];
type DemoProgress = { played: Record<string, true>; reviews: Record<string, string>; exchanges: RewardId[] };
const earnedPoints = (progress: DemoProgress) => Object.values(progress.reviews).filter((vote) => vote !== "Je passe").length * 10;
const rewardBalance = (progress: DemoProgress) => earnedPoints(progress) - progress.exchanges.reduce((sum, id) => sum + (rewardOffers.find((offer) => offer.id === id)?.cost ?? 0), 0);
const worldKey = (language: Language, world: string) => `${language}:${world}:`;
const demoCount = (items: Record<string, unknown>, prefix: string) => Object.keys(items).filter((key) => key.startsWith(prefix)).length;

function SceneImage({ src, alt, className }: { src: string; alt: string; className: string }) {
  const [failed, setFailed] = useState(false);
  return failed ? <div className="grid min-h-40 place-items-center bg-slate-100 p-5 text-center text-sm font-semibold text-brand-blue">{alt}</div> : <img src={src} alt={alt} className={className} onError={() => setFailed(true)} />;
}
type IconName =
  | "home"
  | "play"
  | "check"
  | "trophy"
  | "user"
  | "bell"
  | "arrow"
  | "mic"
  | "pause"
  | "volume"
  | "shield"
  | "flame"
  | "star"
  | "signal"
  | "lock"
  | "close"
  | "redo";

function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  const paths: Record<IconName, React.ReactNode> = {
    home: (
      <>
        <path d="m3 10 9-7 9 7" />
        <path d="M5 9v11h14V9M9 20v-6h6v6" />
      </>
    ),
    play: <path d="m8 5 11 7-11 7Z" />,
    check: <path d="m5 12 4 4L19 6" />,
    trophy: (
      <>
        <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0Z" />
        <path d="M7 6H4v2a4 4 0 0 0 4 4M17 6h3v2a4 4 0 0 1-4 4" />
      </>
    ),
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 21a8 8 0 0 1 16 0" />
      </>
    ),
    bell: (
      <>
        <path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </>
    ),
    arrow: (
      <>
        <path d="m9 18 6-6-6-6" />
      </>
    ),
    mic: (
      <>
        <rect x="8" y="3" width="8" height="13" rx="4" />
        <path d="M5 11a7 7 0 0 0 14 0M12 18v3M9 21h6" />
      </>
    ),
    pause: (
      <>
        <path d="M9 5v14M15 5v14" />
      </>
    ),
    volume: (
      <>
        <path d="M11 5 6 9H3v6h3l5 4Z" />
        <path d="M15 9a4 4 0 0 1 0 6M18 6a8 8 0 0 1 0 12" />
      </>
    ),
    shield: (
      <>
        <path d="M12 22s8-3 8-10V5l-8-3-8 3v7c0 7 8 10 8 10" />
        <path d="m9 12 2 2 4-5" />
      </>
    ),
    flame: (
      <path d="M13 22c4-1 7-4 7-9 0-4-2-7-5-10 0 4-2 5-3 7-1-2-2-3-4-4 0 3-4 5-4 9 0 4 3 7 7 7-2-1-3-3-2-5 1 1 2 2 3 2 2-1 3-3 2-6 3 3 4 7-1 9Z" />
    ),
    star: <path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-2.9-5.6 2.9 1.1-6.2L3 9.6l6.2-.9Z" />,
    signal: (
      <>
        <path d="M5 16a10 10 0 0 1 14 0M8 19a6 6 0 0 1 8 0" />
        <circle cx="12" cy="22" r=".6" />
      </>
    ),
    lock: (
      <>
        <rect x="5" y="10" width="14" height="11" rx="2" />
        <path d="M8 10V7a4 4 0 0 1 8 0v3" />
      </>
    ),
    close: (
      <>
        <path d="m6 6 12 12M18 6 6 18" />
      </>
    ),
    redo: (
      <>
        <path d="M20 7v5h-5" />
        <path d="M19 12a7 7 0 1 0-2 5" />
      </>
    ),
  };
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
}

function Button({
  children,
  variant = "primary",
  icon,
  onClick,
  disabled,
  className = "",
}: {
  children: React.ReactNode;
  variant?: "primary" | "secondary" | "ghost";
  icon?: IconName;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      className={`button button--${variant} ${className}`}
      onClick={onClick}
      disabled={disabled}
    >
      {icon && <Icon name={icon} />}
      <span className="text-[rgb(0,_2,_4)]">{children}</span>
    </button>
  );
}

const worlds = [
  {
    id: "01",
    title: "Les salutations",
    desc: "Rencontrer, saluer et prendre congé",
    progress: 68,
    icon: "Aa",
    tone: "orange",
    levels: 12,
    image: "/world-salutations.webp",
    location: "Conakry · Le quartier",
    prompt: "Comment saluerais-tu cette personne ?",
    context: "Vous vous rencontrez le matin devant une maison du quartier.",
  },
  {
    id: "02",
    title: "Le marché",
    desc: "Produits, prix et conversations du quotidien",
    progress: 35,
    icon: "₣",
    tone: "blue",
    levels: 16,
    image: "/world-market.webp",
    location: "Conakry · Le marché",
    prompt: "Comment demanderais-tu le prix de ce produit ?",
    context: "Tu souhaites acheter un produit au marché et engager la conversation.",
  },
  {
    id: "03",
    title: "La maison",
    desc: "Famille, objets et activités de la maison",
    progress: 12,
    icon: "⌂",
    tone: "violet",
    levels: 14,
    image: "/world-home.webp",
    location: "Kindia · La cour familiale",
    prompt: "Comment présenterais-tu cet objet de la maison ?",
    context: "Un proche te demande de décrire un objet utilisé dans la cour.",
  },
  {
    id: "04",
    title: "Nature et environnement",
    desc: "Paysages, plantes, météo et environnement",
    progress: 0,
    icon: "✦",
    tone: "green",
    levels: 20,
    image: "/world-nature.webp",
    location: "Fouta-Djalon · Les hauts plateaux",
    prompt: "Comment décrirais-tu ce paysage ?",
    context: "Tu racontes à un proche ce que tu observes dans ce paysage naturel.",
  },
];

const guides: Record<GuideId, { name: string; avatar: string; role: string }> = {
  aissatou: { name: "Aïssatou", avatar: "/avatar-2.webp", role: "Guide bienveillante" },
  mamadou: { name: "Mamadou", avatar: "/avatar-1.webp", role: "Guide aventure" },
  mmah: { name: "M’Mah", avatar: "/avatar-4.webp", role: "Guide communauté" },
};

function Brand({ compact = false, tagline = "JOUE. PARLE. CONTRIBUE.", taglineClass = "" }: { compact?: boolean; tagline?: string; taglineClass?: string }) {
  return (
    <div className="brand shrink-0">
      <img
        src={compact ? "/afala-app-icon.webp" : "/afala-logo-horizontal.webp"}
        alt="AFALA"
        className={compact ? "" : "mix-blend-multiply"}
      />
      {!compact && <small style={{ color: "rgb(0, 2, 4)" }} className={`bg-[rgb(255,_255,_255)] opacity-[1] border-[0px] border-[rgba(0,_0,_0,_0)] border-none ${taglineClass}`}>{tagline}</small>}
    </div>
  );
}

function UserAvatar({
  src,
  name,
  size = "medium",
  online = false,
  speaking = false,
}: {
  src: string;
  name: string;
  size?: "small" | "medium" | "large";
  online?: boolean;
  speaking?: boolean;
}) {
  return (
    <div
      className={`user-avatar user-avatar--${size} ${online ? "is-online" : ""} ${speaking ? "is-speaking" : ""}`}
    >
      <img src={src} alt={`Portrait de ${name}`} />
      {online && <i aria-label="En ligne" />}
      {speaking && (
        <span className="avatar-sound" aria-label="Parle actuellement">
          <b />
          <b />
          <b />
        </span>
      )}
    </div>
  );
}

function AppHeader({ onProfile, nickname }: { onProfile: () => void; nickname: string }) {
  return (
    <header className="app-header !bg-white">
      <Brand tagline="PARLONS NOS LANGUES C'EST MIEUX" />
      <div className="header-actions">
        <div className="online-pill">
          <span /> En ligne
        </div>
        <button className="icon-button" aria-label="Notifications">
          <Icon name="bell" />
        </button>
        <button className="avatar-trigger" aria-label="Ouvrir le profil" onClick={onProfile}>
          <UserAvatar src="/avatar-1.webp" name={nickname} size="small" online />
        </button>
      </div>
    </header>
  );
}

function BottomNav({ screen, setScreen, remaining }: { screen: Screen; setScreen: (s: Screen) => void; remaining: number }) {
  const items: { id: Screen; label: string; icon: IconName }[] = [
    { id: "home", label: "Accueil", icon: "home" },
    { id: "worlds", label: "Jouer", icon: "play" },
    { id: "validate", label: "Valider", icon: "check" },
    { id: "leaderboard", label: "Classement", icon: "trophy" },
    { id: "profile", label: "Profil", icon: "user" },
  ];
  return (
    <nav className="bottom-nav" aria-label="Navigation principale">
      {items.map((item, i) => (
        <button
          key={`${item.label}-${i}`}
          className={screen === item.id ? "active" : ""}
          onClick={() => setScreen(item.id)}
        >
          <Icon name={item.icon} />
          <span>{item.label}</span>
          {item.id === "validate" && remaining > 0 && <i className="!w-auto !min-w-4 !px-0.5 !text-[#092b4f]">{remaining}</i>}
        </button>
      ))}
    </nav>
  );
}

function Home({ go, language, startWorld, nickname, played, remaining }: { go: (s: Screen) => void; language: Language; startWorld: (id: string) => void; nickname: string; played: DemoProgress["played"]; remaining: number }) {
  const weekly = getRanking("semaine", "Toutes");
  const personalRank = weekly.findIndex((user) => user.current);
  return (
    <main className="page home-page bg-white">
      <section className="hero">
        <div className="hero__copy">
          <span className="eyebrow eyebrow--light">NIVEAU 8 · EXPLORATEUR</span>
          <h1 className="break-words">Bonjour {nickname} !</h1>
          <p>Prêt à faire entendre ta voix aujourd’hui ?</p>
          <div className="hero__actions">
            <Button onClick={() => go("worlds")} icon="play">
              Jouer maintenant
            </Button>
            <Button onClick={() => go("validate")} variant="secondary" icon="check">
              Valider une voix
            </Button>
          </div>
        </div>
        <div className="hero__visual [&>img]:-translate-y-[13%]">
          <div className="speech-chip">
            <span>{demoMode ? "DÉMO" : "+25 XP"}</span>
            <strong>Mission du jour</strong>
          </div>
          <img
            src="/afala-guide.png"
            alt="Aïssatou, guide AFALA, sourit et souhaite la bienvenue"
          />
        </div>
        <div className="hero__progress">
          <div>
            <span>Progression du niveau</span>
            <strong>1 840 / 2 200 XP</strong>
          </div>
          <div className="progress progress--light">
            <i style={{ width: "84%" }} />
          </div>
        </div>
      </section>

      <section className="content-grid">
        <div className="primary-column">
          <div className="section-heading">
            <div>
              <span className="eyebrow">À FAIRE AUJOURD’HUI</span>
              <h2>Ta mission du jour</h2>
            </div>
            <button className="text-button" onClick={() => go("worlds")}>
              Voir les missions <Icon name="arrow" size={18} />
            </button>
          </div>
          <article className="mission-card">
            <div className="mission-card__art border-[0px] border-[rgba(0,_0,_0,_0)] border-none">
              <span className="mission-number">03</span>
              <div className="sound-rings">
                <Icon name="mic" size={30} />
              </div>
            </div>
            <div className="mission-card__body">
              <div className="mission-meta">
                <span>{language}</span>
                <span>3 min</span>
                <span>{demoMode ? "Simulation" : "+25 XP"}</span>
              </div>
              <h3>Salue une personne de ton quartier</h3>
              <p>Observe la situation, puis réponds naturellement avec ta voix.</p>
              <div className="mission-card__footer">
                <div className="progress">
                  <i style={{ width: `${demoMode ? demoCount(played, worldKey(language, "01")) * 10 : 40}%` }} />
                </div>
                <Button onClick={() => startWorld("01")}>Commencer</Button>
              </div>
            </div>
          </article>
          <div className="section-heading">
            <div>
              <span className="eyebrow">TON AVENTURE</span>
              <h2>Continue ton parcours</h2>
            </div>
            <button className="text-button" onClick={() => go("worlds")}>
              Tous les mondes <Icon name="arrow" size={18} />
            </button>
          </div>
          <div className="world-row">
            {worlds.slice(0, 3).map((world) => {
              const progress = demoMode ? demoCount(played, worldKey(language, world.id)) * 10 : world.progress;
              return (
              <article
                className={`world-mini world-mini--${world.tone}`}
                key={world.id}
                onClick={() => go("worlds")}
                tabIndex={0}
              >
                <div className="world-mini__top">
                  <span>{world.icon}</span>
                  <small>{progress}%</small>
                </div>
                <h3>{world.title}</h3>
                <div className="progress">
                  <i style={{ width: `${progress}%` }} />
                </div>
              </article>
              );
            })}
          </div>
        </div>
        <aside className="side-column">
          <div className="streak-card">
            <div className="streak-icon">
              <Icon name="flame" />
            </div>
            <div>
              <span>Série en cours</span>
              <strong>6 jours</strong>
            </div>
            <div className="week-dots">
              {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => (
                <span className={i < 6 ? "done" : ""} key={i}>
                  {i < 6 ? "✓" : d}
                </span>
              ))}
            </div>
          </div>
          <div className="validation-card">
            <div className="card-title">
              <div>
                <span className="eyebrow">COMMUNAUTÉ</span>
                <h3>{demoMode ? remaining ? `${remaining} exemples à examiner` : "Tous les exemples ont été traités" : "Valider une voix"}</h3>
              </div>
              <span className="soft-icon">
                <Icon name="volume" />
              </span>
            </div>
            <p>Ton avis aide la communauté à préserver des contributions de qualité.</p>
            <Button variant="secondary" onClick={() => go("validate")}>
              Commencer la validation
            </Button>
          </div>
          <div
            className="rank-card"
            onClick={() => go("leaderboard")}
            onKeyDown={(event) => event.key === "Enter" && go("leaderboard")}
            role="button"
            tabIndex={0}
          >
            <span>Classement de la semaine · Démo</span>
            <div>
              <strong className="!font-display !font-bold">#{personalRank + 1}</strong>
              <p>Sur {weekly.length} profils fictifs</p>
            </div>
            <div className="rank-footer">
              <span>{weekly[personalRank]?.xp.toLocaleString("fr-FR")} XP cette semaine</span>
              <Icon name="arrow" size={18} />
            </div>
          </div>
        </aside>
      </section>
    </main>
  );
}

function Worlds({
  mode,
  guideId,
  setMode,
  setGuideId,
  startWorld,
  preferencesOpen,
  setPreferencesOpen,
  language,
  setLanguage,
  played,
}: {
  mode: ExperienceMode;
  guideId: GuideId;
  setMode: (mode: ExperienceMode) => void;
  setGuideId: (guide: GuideId) => void;
  startWorld: (worldId: string) => void;
  preferencesOpen: boolean;
  setPreferencesOpen: (open: boolean) => void;
  language: Language;
  setLanguage: (language: Language) => void;
  played: DemoProgress["played"];
}) {
  const modeLabels: Record<ExperienceMode, string> = {
    decouverte: "Découverte",
    equilibre: "Équilibré",
    immersion: "Immersion",
  };
  return (
    <main className="page worlds-page">
      <div className="page-title">
        <div>
          <span className="eyebrow">EXPLORE LA GUINÉE PAR LA VOIX</span>
          <h1 className="text-[rgb(0,_2,_4)]">Choisis ton monde</h1>
          <p className="text-[rgb(0,_2,_4)]">Chaque mission est adaptée à ton niveau. Tu peux avancer à ton rythme.</p>
        </div>
        <div className="world-preferences">
          <div>
            <span>Expérience actuelle</span>
            <strong className="text-[rgb(0,_2,_4)]">{modeLabels[mode]}</strong>
          </div>
          <button className="text-[rgb(0,_2,_4)]" onClick={() => setPreferencesOpen(true)}>
            <Icon name="user" size={18} /> Personnaliser
          </button>
        </div>
      </div>
      <div className="worlds-grid">
        {worlds.map((world) => {
          const count = demoCount(played, worldKey(language, world.id));
          const progress = demoMode ? count * 10 : world.progress;
          return (
          <article className={`world-card world-card--${world.tone}`} key={world.id}>
            <div className="world-card__scene">
              <img className="world-background" src={world.image} alt={world.location} />
              <div className="scene-shade" />
              <span className="world-index">MONDE {world.id}</span>
              <span className="world-location">{world.location}</span>
              <div className="world-guide">
                <UserAvatar
                  src={guides[guideId].avatar}
                  name={guides[guideId].name}
                  size="medium"
                />
                <span>{guides[guideId].name}</span>
              </div>
            </div>
            <div className="world-card__content">
              <div className="world-card__title">
                <div>
                  <h2 className="text-[rgb(0,_2,_4)]">{world.title}</h2>
                  <p className="text-[rgb(0,_2,_4)]">{world.desc}</p>
                </div>
                <span>{demoMode ? "10 missions" : `${world.levels} niveaux`}</span>
              </div>
              <div className="world-card__progress">
                <div>
                  <span className="text-[rgb(0,_2,_4)]">{demoMode && count === missionTotal ? "En attente de validation" : "Progression"}</span>
                  <strong>{demoMode ? `${count}/10` : `${progress}%`}</strong>
                </div>
                <div className="progress">
                  <i style={{ width: `${progress}%` }} />
                </div>
              </div>
              <Button
                onClick={() => startWorld(world.id)}
                variant={progress ? "primary" : "secondary"}
                className={progress ? "!text-[#092b4f]" : ""}
              >
                {demoMode && count === missionTotal ? "Revoir le parcours" : progress ? "Reprendre l’aventure" : "Découvrir"}
              </Button>
            </div>
          </article>
          );
        })}
      </div>
      {preferencesOpen && (
        <div className="preference-overlay" role="presentation">
          <section className="game-preferences" role="dialog" aria-modal="true">
            <header>
              <div>
                <span className="eyebrow">PRÉFÉRENCES DE JEU</span>
                <h2>Une aventure qui te ressemble</h2>
                <p>Tu peux modifier ces choix à tout moment. Aucun monde ne sera bloqué.</p>
              </div>
              <button
                className="icon-button"
                onClick={() => setPreferencesOpen(false)}
                aria-label="Fermer"
              >
                <Icon name="close" />
              </button>
            </header>
            <div className="preference-section">
              <label className="grid gap-2 text-sm font-bold text-brand-blue">
                Langue de jeu
                <select className="min-h-11 rounded-xl border border-slate-300 bg-white px-3" value={language} onChange={(event) => setLanguage(event.target.value as Language)}>
                  {languages.map((option) => <option key={option}>{option}</option>)}
                </select>
              </label>
            </div>
            <div className="preference-section">
              <h3>Style d’expérience</h3>
              <div className="mode-options">
                {(
                  [
                    ["decouverte", "Découverte", "Consignes courtes, visuelles et rassurantes"],
                    ["equilibre", "Équilibré", "Situations naturelles et difficulté progressive"],
                    ["immersion", "Immersion", "Dialogues détaillés et contextes plus complexes"],
                  ] as const
                ).map(([id, label, description]) => (
                  <button
                    key={id}
                    className={mode === id ? "selected" : ""}
                    onClick={() => setMode(id)}
                  >
                    <span>{id === "decouverte" ? "01" : id === "equilibre" ? "02" : "03"}</span>
                    <div>
                      <strong>{label}</strong>
                      <small>{description}</small>
                    </div>
                    {mode === id && <Icon name="check" />}
                  </button>
                ))}
              </div>
            </div>
            <div className="preference-section">
              <h3>Choisis ton guide</h3>
              <div className="guide-options">
                {(Object.entries(guides) as [GuideId, (typeof guides)[GuideId]][]).map(
                  ([id, guide]) => (
                    <button
                      key={id}
                      className={guideId === id ? "selected" : ""}
                      onClick={() => setGuideId(id)}
                    >
                      <UserAvatar
                        src={guide.avatar}
                        name={guide.name}
                        size="medium"
                        speaking={guideId === id}
                      />
                      <strong>{guide.name}</strong>
                      <small>{guide.role}</small>
                    </button>
                  ),
                )}
              </div>
            </div>
            <div className="preference-accessibility">
              <Icon name="shield" />
              <div>
                <strong>Animations respectueuses</strong>
                <p>
                  Les mouvements sont automatiquement réduits si ton appareil demande moins
                  d’animations.
                </p>
              </div>
            </div>
            <Button onClick={() => setPreferencesOpen(false)} className="full-button">
              Enregistrer mes préférences
            </Button>
          </section>
        </div>
      )}
    </main>
  );
}

function Waveform({ active = false }: { active?: boolean }) {
  return (
    <div
      className={`waveform ${active ? "waveform--active" : ""}`}
      aria-label={active ? "Enregistrement audio en cours" : "Aperçu de la forme d’onde"}
    >
      {Array.from({ length: 36 }).map((_, i) => (
        <i
          key={i}
          style={{ height: `${18 + ((i * 17) % 58)}%`, animationDelay: `${(i % 8) * 70}ms` }}
        />
      ))}
    </div>
  );
}

function DemoSequence({ kind, avatar, onContinue, continueLabel, onComplete, initialChoice = "", onVote }: { kind: "mission" | "validation"; avatar?: string; onContinue?: () => void; continueLabel?: string; onComplete?: () => void; initialChoice?: string; onVote?: (vote: string) => void }) {
  const [phase, setPhase] = useState<"idle" | "active" | "done">("idle");
  const [choice, setChoice] = useState(initialChoice);
  const training = kind === "mission";
  const result = useRef<HTMLHeadingElement>(null);
  const complete = useRef(onComplete);
  complete.current = onComplete;
  useEffect(() => {
    if (phase !== "active") return;
    const timer = window.setTimeout(() => { complete.current?.(); setPhase("done"); }, 5000);
    return () => window.clearTimeout(timer);
  }, [phase]);
  useEffect(() => {
    if (phase === "done") result.current?.focus({ preventScroll: true });
  }, [phase]);

  return (
    <div className={`${panel} p-5 text-center sm:p-7`}>
      <span className="inline-flex rounded-full bg-orange-50 px-3 py-1 text-xs font-bold text-[#794414]">Simulation · Sans audio</span>
      {avatar && <div className={`mx-auto mt-4 grid w-fit place-items-center rounded-full border-2 p-1 ${phase === "done" ? "border-brand-orange motion-safe:animate-[greeting-gesture_1.2s_ease-in-out]" : "border-blue-100"}`}><UserAvatar src={avatar} name="Guide de la démonstration" size="large" /></div>}
      {phase === "idle" && <>
        <h2 className="mt-4 font-display text-xl font-bold text-brand-blue">{training ? "À toi de jouer" : "Écoute simulée"}</h2>
        <p className={`${subtle} mt-2`}>{training ? "Teste la mission sans ouvrir le micro. Tu peux prononcer la réponse pour toi." : "Teste la validation avec une animation de cinq secondes. Aucun son ne sera diffusé."}</p>
        <Button className="mt-4 !text-[#092b4f]" icon={training ? "mic" : "play"} onClick={() => setPhase("active")}>{training ? "Simuler ma réponse" : "Simuler l’écoute"}</Button>
      </>}
      {phase === "active" && <>
        <h2 role="status" className="mt-4 font-display text-xl font-bold text-brand-blue">{training ? "Réponse simulée en cours…" : "Écoute simulée en cours…"}</h2>
        <div aria-hidden="true"><Waveform active /></div>
        <span className={subtle}>Durée : 5 secondes</span>
        <div className="mt-3"><Button variant="secondary" onClick={() => setPhase("idle")}>Annuler</Button></div>
      </>}
      {phase === "done" && <>
        <div className="relative mx-auto mt-4 grid size-16 place-items-center rounded-full bg-brand-orange text-[#092b4f] ring-8 ring-orange-100 motion-safe:animate-[greeting-gesture_1.2s_ease-in-out]">
          <Icon name={training ? "trophy" : "star"} size={32} />
          <span className="absolute -left-3 -top-1 text-brand-blue" aria-hidden="true">✦</span><span className="absolute -right-3 bottom-1 text-brand-blue" aria-hidden="true">✦</span>
        </div>
        <h2 ref={result} tabIndex={-1} className="mt-4 font-display text-xl font-bold text-brand-blue">{training ? "Bravo, mission simulée !" : "Bravo, écoute terminée !"}</h2>
        <p className={`${subtle} mt-2`}>{training ? "Aucun enregistrement n’a été créé ni envoyé." : "Quel serait ton avis sur cet exemple ?"}</p>
        {!training && <div role="group" aria-label="Ton avis de démonstration" className="mt-3 flex flex-wrap justify-center gap-2">
          {["Correspond", "Ne correspond pas", "Je passe"].map((item) => <button className={`min-h-11 rounded-xl border px-3 text-sm font-bold text-brand-blue ${choice === item ? "border-brand-blue bg-blue-50" : "border-slate-300"}`} key={item} aria-pressed={choice === item} disabled={!!initialChoice && initialChoice !== "Je passe" && initialChoice !== item} onClick={() => { setChoice(item); onVote?.(item); }}>{item}</button>)}
        </div>}
        {!training && choice && <p role="status" className="mt-3 text-sm font-bold text-brand-blue">{choice === "Je passe" ? "Exemple passé sans vote." : "Avis simulé. Aucun vote n’a été envoyé."}</p>}
        <div className="mt-4 flex flex-wrap justify-center gap-2">
          <Button variant="secondary" icon="redo" onClick={() => { setChoice(initialChoice); setPhase("idle"); }}>Rejouer</Button>
          {onContinue && <Button className="!text-[#092b4f]" onClick={onContinue}>{continueLabel ?? "Retour aux mondes"}</Button>}
        </div>
      </>}
    </div>
  );
}

function DemoValidation({ language, reviews, onVote }: { language: Language; reviews: DemoProgress["reviews"]; onVote: (key: string, vote: string) => void }) {
  const [selection, setSelection] = useState<{ world: string; index: number } | null>(null);
  const world = worlds.find((item) => item.id === selection?.world);
  if (!selection || !world) return <main className="page validation-page">
    <div className="page-title"><div><p className={labelStyle}>Atelier communautaire · Démonstration</p><h1>Valider par monde</h1><p>Choisis une catégorie pour examiner dix exemples en {language.toLowerCase()}.</p></div></div>
    <div className="grid gap-4 sm:grid-cols-2">{worlds.map((item) => {
      const prefix = worldKey(language, item.id);
      const count = demoCount(reviews, prefix);
      return <button key={item.id} className={`${panel} flex min-h-24 items-center gap-3 p-3 text-left hover:border-brand-blue sm:gap-4`} onClick={() => setSelection({ world: item.id, index: Math.max(0, missions[item.id].findIndex((_, index) => !reviews[prefix + index])) })}>
        <div className="size-16 shrink-0 overflow-hidden rounded-xl bg-blue-50"><SceneImage src={item.image} alt={item.title} className="size-full object-cover" /></div>
        <div className="min-w-0 flex-1"><strong className={labelStyle}>{item.title}</strong><p className={subtle}>{count}/10 exemples traités</p></div><Icon name="arrow" size={18} />
      </button>;
    })}</div>
  </main>;
  const key = worldKey(language, world.id) + selection.index;
  const [phrase, image, description] = missions[world.id][selection.index];
  const move = (index: number) => setSelection({ world: world.id, index });
  return <main className="page validation-page">
    <div className="page-title"><div><p className={labelStyle}>Studio d’écoute · {language}</p><h1>{world.title}</h1><p>Exemple {selection.index + 1} sur {missionTotal} · {demoCount(reviews, worldKey(language, world.id))} traités</p></div></div>
    <div className="mb-4 flex flex-wrap gap-2" aria-label="Navigation des exemples">
      <Button variant="secondary" disabled={selection.index === 0} onClick={() => move(selection.index - 1)}>Précédent</Button>
      <Button variant="secondary" disabled={selection.index === missionTotal - 1} onClick={() => move(selection.index + 1)}>Suivant</Button>
      <Button variant="ghost" icon="close" onClick={() => setSelection(null)}>Quitter la validation</Button>
    </div>
    <div className="grid items-start gap-4 md:grid-cols-[0.9fr_1fr]">
      <section className={`${panel} p-5 sm:p-7`}>
        <p className={labelStyle}>Consigne de démonstration · {language}</p>
        <h2 className="mt-2 font-display text-2xl font-bold text-brand-blue">« {phrase} »</h2>
        <div className="mt-4 overflow-hidden rounded-2xl bg-slate-100"><SceneImage key={image} src={image} alt={description ?? phrase} className="aspect-square max-h-56 w-full object-contain" /></div>
        <p className={`${subtle} mt-3`}>{reviews[key] ? `Choix local : ${reviews[key]}. ` : ""}Ces exemples sont fictifs et ne valident pas tes propres missions.</p>
      </section>
      <DemoSequence key={key} kind="validation" avatar={["/avatar-4.webp", "/avatar-5.webp", "/avatar-6.webp"][selection.index % 3]} initialChoice={reviews[key]} onVote={(vote) => onVote(key, vote)} />
    </div>
  </main>;
}

function RecordScreen({
  back,
  onRecorded,
  world,
  mode,
  guideId,
  language,
  missionIndex = 0,
  playedCount = 0,
  onDemoComplete,
  onNext,
}: {
  back: () => void;
  onRecorded: (take: LocalTake) => void;
  world: (typeof worlds)[number];
  mode: ExperienceMode;
  guideId: GuideId;
  language: Language;
  missionIndex?: number;
  playedCount?: number;
  onDemoComplete?: () => void;
  onNext?: () => void;
}) {
  const [phase, setPhase] = useState<"prepare" | "ready" | "recording" | "review" | "saved">(
    "prepare",
  );
  const [error, setError] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [audioUrl, setAudioUrl] = useState("");
  const mediaRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const guide = guides[guideId];
  const greeting = world.id === "01";
  const subject = world.id === "02" ? ((demoMode ? missionIndex % 2 === 1 : mode === "immersion") ? { name: "Des tomates", asset: "tomates" } : { name: "Une mangue", asset: "mangue" }) : world.id === "03" ? { name: "Une carafe", asset: "carafe" } : { name: "Une feuille", asset: "feuille" };
  const [phrase, visual, description] = demoMode
    ? missions[world.id][missionIndex]
    : greeting
      ? (mode === "immersion" ? missions["01"][1] : missions["01"][0])
      : [subject.name, `/mission-${subject.asset}.webp`];
  const video = visual === missionPath("bonjour");
  const [videoError, setVideoError] = useState(false);
  const clip = useRef<HTMLVideoElement>(null);
  const [gesture, setGesture] = useState(0);
  const keepUrl = useRef(false);
  const draftUrl = useRef("");

  useEffect(
    () => () => {
      if (mediaRef.current) mediaRef.current.onstop = null;
      streamRef.current?.getTracks().forEach((track) => track.stop());
      if (timerRef.current) window.clearInterval(timerRef.current);
      if (!keepUrl.current && draftUrl.current) URL.revokeObjectURL(draftUrl.current);
    },
    [],
  );

  const askPermission = async () => {
    setError("");
    if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === "undefined") {
      setError(
        "Ce navigateur ne permet pas l’enregistrement. Essaie une version récente de Chrome, Safari ou Firefox en connexion sécurisée.",
      );
      return;
    }
    try {
      streamRef.current = await navigator.mediaDevices.getUserMedia({ audio: true });
      setPhase("ready");
    } catch {
      setError(
        "L’accès au microphone est refusé. Autorise AFALA dans les réglages du navigateur, puis réessaie.",
      );
    }
  };

  const startRecording = () => {
    if (!streamRef.current) return;
    const chunks: Blob[] = [];
    const recorder = new MediaRecorder(streamRef.current);
    recorder.ondataavailable = (event) => event.data.size && chunks.push(event.data);
    recorder.onstop = () => {
      const url = URL.createObjectURL(
        new Blob(chunks, { type: recorder.mimeType || "audio/webm" }),
      );
      draftUrl.current = url;
      setAudioUrl(url);
      setPhase("review");
    };
    mediaRef.current = recorder;
    recorder.start();
    setSeconds(0);
    setPhase("recording");
    timerRef.current = window.setInterval(() => setSeconds((s) => s + 1), 1000);
  };

  const stopRecording = () => {
    mediaRef.current?.stop();
    streamRef.current?.getTracks().forEach((track) => track.stop());
    if (timerRef.current) window.clearInterval(timerRef.current);
  };

  const reset = async () => {
    if (audioUrl) URL.revokeObjectURL(audioUrl);
    draftUrl.current = "";
    setAudioUrl("");
    setSeconds(0);
    setPhase("prepare");
    await askPermission();
  };

  return (
    <main className="min-h-dvh bg-[#092b4f] pb-10">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-8">
        <button
          className="icon-button !bg-white"
          onClick={back}
          aria-label="Quitter la mission"
        >
          <Icon name="close" />
        </button>
        <div className="text-center text-sm font-bold text-white"><p>{world.title}</p>{demoMode && <p className="text-[#dbe8f6]">Mission {missionIndex + 1} sur {missionTotal}</p>}</div>
        <span className="shrink-0 rounded-full border border-white/25 px-3 py-2 text-sm font-bold text-white">{language}</span>
      </header>
      <div className="mx-auto max-w-6xl space-y-4 px-4 sm:px-8">
        <section className="relative isolate overflow-hidden rounded-3xl border border-white/20 bg-brand-blue" aria-labelledby="mission-phrase">
          <img src={world.image} alt="" className="absolute inset-0 -z-20 size-full object-cover" onError={(event) => { event.currentTarget.hidden = true; }} />
          <div className="absolute inset-0 -z-10 bg-gradient-to-b from-[#071d35]/25 via-[#071d35]/35 to-[#071d35]/90" />
          <div className="px-3 pt-3 sm:px-6 sm:pt-5">
            <span className="inline-block rounded-full bg-[#092b4f] px-3 py-1.5 text-sm font-semibold text-white">{world.location}</span>
          </div>
          <div className={`mx-auto items-center px-3 pb-5 pt-4 sm:px-8 sm:pb-8 ${greeting ? "grid max-w-4xl grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3 sm:gap-8" : "grid max-w-lg justify-items-center gap-3"}`}>
            <div className={`w-full overflow-hidden rounded-2xl border-2 border-white/65 bg-[#f4eee1] shadow-xl ${greeting ? "max-w-80 justify-self-end" : "max-w-52 sm:max-w-60"}`}>
              {video && !videoError ? (
                <video ref={clip} src="/mission-scenes/bonjour.mp4" poster={visual} muted playsInline preload="metadata" aria-label={description} className="aspect-square w-full object-cover" onError={() => setVideoError(true)} />
              ) : (
                <SceneImage key={`${visual}-${gesture}`} src={visual} alt={description ?? phrase} className={`aspect-square w-full object-cover ${greeting && gesture ? "motion-safe:animate-[greeting-gesture_1.2s_ease-in-out]" : ""}`} />
              )}
            </div>
            <div className={`rounded-2xl border border-white/30 bg-[#092b4f] px-3 py-3 text-white shadow-lg sm:px-6 sm:py-5 ${greeting ? "" : "text-center"}`}>
              <p className="text-sm font-semibold text-[#dceaf7]">Repère en français</p>
              <h1 id="mission-phrase" className="mt-1 break-words font-display text-xl font-bold tracking-tight sm:text-4xl">{phrase}</h1>
              {video && !videoError ? <button className="mt-1 inline-flex min-h-11 items-center gap-2 text-left text-sm font-bold text-[#ffcb92]" onClick={() => {
                if (!clip.current) return;
                if (!clip.current.paused) { clip.current.pause(); return; }
                clip.current.currentTime = 0;
                void clip.current.play().catch(() => setVideoError(true));
              }}><Icon name="play" size={18} /> Voir / arrêter le geste</button> : greeting && <button className="mt-1 inline-flex min-h-11 items-center gap-2 text-left text-sm font-bold text-[#ffcb92]" onClick={() => setGesture((value) => value + 1)}><Icon name="redo" size={18} /> Revoir la scène</button>}
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-2xl" aria-label="Ta réponse">
          {demoMode && playedCount === missionTotal && <div className="mb-3 rounded-xl border border-orange-200 bg-orange-50 p-4 text-sm text-[#65370c]" role="status"><strong className="block">Monde terminé · En attente de validation</strong>Les dix missions sont jouées. Aucun avis indépendant n’a été reçu dans cette simulation.</div>}
          {demoMode ? <DemoSequence kind="mission" avatar={guide.avatar} onComplete={onDemoComplete} onContinue={missionIndex < missionTotal - 1 ? onNext : back} continueLabel={missionIndex < missionTotal - 1 ? "Mission suivante" : "Retour aux mondes"} /> : <div className="recorder !m-0 !min-h-0 !bg-white !p-5 [&>p]:!text-sm [&_.button--primary]:!text-[#092b4f]">
            {phase === "prepare" && (
              <>
                <h2>À toi de parler en {language.toLowerCase()}</h2>
                <p>
                  Autorise le micro pour répondre. Évite les informations personnelles : rien n’est envoyé.
                </p>
                <Button onClick={askPermission} icon="mic">
                  Autoriser le microphone
                </Button>
              </>
            )}
            {phase === "ready" && (
              <>
                <span className="status-badge status-badge--ready">
                  <i /> Microphone prêt
                </span>
                <Waveform />
                <h2>Quand tu es prêt, appuie sur le bouton</h2>
                <button
                  className="record-button"
                  onClick={startRecording}
                  aria-label="Commencer l’enregistrement"
                >
                  <Icon name="mic" size={40} />
                </button>
                <strong className="record-hint">Appuie pour parler</strong>
              </>
            )}
            {phase === "recording" && (
              <>
                <span className="status-badge status-badge--recording">
                  <i /> Enregistrement en cours
                </span>
                <Waveform active />
                <div className="record-timer !font-display !font-bold">{String(Math.floor(seconds / 60)).padStart(2, "0")}:{String(seconds % 60).padStart(2, "0")}</div>
                <button
                  className="record-button record-button--stop"
                  onClick={stopRecording}
                  aria-label="Arrêter l’enregistrement"
                >
                  <span />
                </button>
                <strong className="record-hint">Appuie pour terminer</strong>
              </>
            )}
            {phase === "review" && (
              <>
                <span className="status-badge status-badge--ready">
                  <i /> Enregistrement terminé
                </span>
                <Waveform />
                <h2>Écoute ta réponse</h2>
                {audioUrl && (
                  <audio className="audio-native" controls src={audioUrl}>
                    Votre navigateur ne prend pas en charge l’audio.
                  </audio>
                )}
                <div className="review-actions">
                  <Button variant="secondary" icon="redo" onClick={reset}>
                    Recommencer
                  </Button>
                  <Button icon="check" onClick={() => {
                    if (!audioUrl) return;
                    keepUrl.current = true;
                    onRecorded({ url: audioUrl, language, phrase });
                    setPhase("saved");
                  }}>
                    Confirmer
                  </Button>
                </div>
                <p className="fine-print">
                  Tu peux réécouter ta réponse avant de la garder pour cette session.
                </p>
              </>
            )}
            {phase === "saved" && (
              <>
                <div className="success-seal">
                  <Icon name="check" size={38} />
                </div>
                <span className="eyebrow">CONTRIBUTION CONFIRMÉE</span>
                <h2>Merci pour ta voix !</h2>
                <p>
                  Ta réponse est disponible dans Valider pour cette session. Aucun fichier n’a été envoyé.
                </p>
                <div className="reward-strip">
                  <Icon name="star" />
                  <div>
                    <strong>+25 XP</strong>
                    <span>Mission accomplie</span>
                  </div>
                </div>
                <Button onClick={back}>Continuer l’aventure</Button>
              </>
            )}
            {error && (
              <div className="error-box" role="alert">
                <strong>Microphone indisponible</strong>
                <p>{error}</p>
                <Button variant="secondary" onClick={askPermission}>
                  Réessayer
                </Button>
              </div>
            )}
          </div>}
        </section>
      </div>
    </main>
  );
}

function Validation({ take }: { take: LocalTake | null }) {
  const [played, setPlayed] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [audioError, setAudioError] = useState("");
  const player = useRef<HTMLAudioElement>(null);
  const [choice, setChoice] = useState<"correct" | "incorrect" | "skip" | "">("");
  const [confirmed, setConfirmed] = useState(false);
  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  const playDemo = async () => {
    setAudioError("");
    if (take && player.current) {
      if (playing) { player.current.pause(); return; }
      try { await player.current.play(); } catch { setAudioError("Impossible de lire l’extrait. Réessaie."); }
      return;
    }
    if (!window.speechSynthesis) { setAudioError("La lecture de l’exemple n’est pas disponible dans ce navigateur."); return; }
    if (playing) { window.speechSynthesis.cancel(); setPlaying(false); return; }
    const utterance = new SpeechSynthesisUtterance("Bonjour, comment vas-tu ?");
    utterance.lang = "fr-FR";
    utterance.onstart = () => setPlaying(true);
    utterance.onend = () => { setPlaying(false); setPlayed(true); };
    utterance.onerror = (event) => {
      setPlaying(false);
      if (event.error !== "canceled" && event.error !== "interrupted") setAudioError("Impossible de lire l’exemple sur cet appareil.");
    };
    window.speechSynthesis.speak(utterance);
  };
  if (confirmed)
    return (
      <main className="page validation-page">
        <div className="validation-success">
          <div className="success-seal">
            <Icon name="check" size={38} />
          </div>
          <span className="eyebrow">AVIS ENREGISTRÉ</span>
          <h1 className="!font-display !font-bold">Merci, ton écoute compte.</h1>
          <p>Ton choix reste dans cette session de démonstration. Aucun avis n’a été envoyé.</p>
          <p className="my-5 text-sm font-bold text-brand-blue">{choice === "skip" ? "Extrait passé sans vote." : choice === "correct" ? "Ton choix : correspond à la consigne." : "Ton choix : ne correspond pas à la consigne."}</p>
          <Button
            onClick={() => {
              setChoice("");
              setPlayed(false);
              setConfirmed(false);
            }}
          >
            Réécouter l’extrait
          </Button>
        </div>
      </main>
    );
  return (
    <main className="page validation-page">
      <div className="page-title">
        <div>
          <span className="eyebrow">VALIDATION COMMUNAUTAIRE</span>
          <h1>Studio d’écoute</h1>
          <p>Écoute la réponse, puis indique si elle correspond à la consigne.</p>
        </div>
        <div className="validation-count !block [&>strong]:!font-display [&>strong]:!text-sm [&>strong]:!font-bold [&>span]:!text-xs">
          <strong>{take ? "Session locale" : "Mode démo"}</strong>
          <span>Aucun vote public</span>
        </div>
      </div>
      <section className="grid items-start gap-5 md:grid-cols-[0.9fr_1.1fr]">
        <div className={`${panel} anonymous-card !rounded-3xl !bg-none !bg-[#edf2f8]`}>
          <span className="inline-flex items-center gap-2 self-start text-sm font-bold text-brand-blue">
            <Icon name="shield" size={16} /> Espace d’écoute privé
          </span>
          <div className={`anon-avatar relative ${playing ? "speaking" : ""}`}>
            <SceneImage src="/avatar-4.webp" alt="Avatar illustratif de l’espace d’écoute" className="size-full object-cover" />
            {playing && (
              <span className="avatar-sound" aria-label="Lecture en cours">
                <b />
                <b />
                <b />
              </span>
            )}
          </div>
          <div className="audio-card border border-slate-200">
            <div className="audio-card__top">
              <div>
                <span className="!text-sm">Extrait audio</span>
                <strong className="!text-sm">{take ? "Ton enregistrement" : "Exemple vocal en français"}</strong>
              </div>
              <button className="play-circle !text-brand-blue" onClick={() => void playDemo()} aria-label={playing ? "Arrêter la lecture" : "Écouter l’extrait"}>
                <Icon name={playing ? "pause" : "play"} />
              </button>
            </div>
            {take && <audio ref={player} src={take.url} onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => { setPlaying(false); setPlayed(true); }} />}
            <Waveform active={playing} />
            <span className="demo-notice !text-sm">
              {take ? "Audio original, non modifié et non publié" : "Voix synthétique pour tester le parcours"}
            </span>
            {audioError && <p role="alert" className="mt-2 text-sm font-semibold text-red-800">{audioError}</p>}
          </div>
        </div>
        <div className={`${panel} decision-panel`}>
          <span className="eyebrow">CONSIGNE D’ORIGINE</span>
          <h2>« {take?.phrase ?? "Bonjour, comment vas-tu ?"} »</h2>
          <p className={subtle}>Langue de la réponse : {take?.language ?? "français (démonstration)"}</p>
          <div className="tip-box">
            <strong>À garder en tête</strong>
            <p className="!text-sm">
              Les variantes régionales et les expressions équivalentes peuvent être correctes. Juge
              l’intention, pas l’accent.
            </p>
          </div>
          <h3>La réponse correspond-elle à la consigne&nbsp;?</h3>
          <div className="choice-list [&_strong]:!text-sm [&_small]:!text-sm">
            <button
              className={choice === "correct" ? "selected correct" : ""}
              aria-pressed={choice === "correct"}
              disabled={!played}
              onClick={() => setChoice("correct")}
            >
              <span>
                <Icon name="check" />
              </span>
              <div>
                <strong>Oui, c’est correct</strong>
                <small>La réponse accomplit la tâche demandée</small>
              </div>
            </button>
            <button
              className={choice === "incorrect" ? "selected incorrect" : ""}
              aria-pressed={choice === "incorrect"}
              disabled={!played}
              onClick={() => setChoice("incorrect")}
            >
              <span>
                <Icon name="close" />
              </span>
              <div>
                <strong>Non, cela ne correspond pas</strong>
                <small>La réponse ne remplit pas la consigne</small>
              </div>
            </button>
            <button
              className={choice === "skip" ? "selected" : ""}
              aria-pressed={choice === "skip"}
              onClick={() => setChoice("skip")}
            >
              <span>?</span>
              <div>
                <strong>Je ne sais pas</strong>
                <small>Passer sans vote positif ou négatif</small>
              </div>
            </button>
          </div>
          {!played && <p className="listen-first !text-sm">Écoute l’extrait jusqu’au bout pour donner ton avis.</p>}
          <Button onClick={() => { player.current?.pause(); window.speechSynthesis?.cancel(); setPlaying(false); setConfirmed(true); }} disabled={!choice} className="full-button">
            Confirmer mon avis
          </Button>
        </div>
      </section>
    </main>
  );
}

function Rewards({ progress, onExchange }: { progress: DemoProgress; onExchange: (id: RewardId) => void }) {
  const [selected, setSelected] = useState<RewardId | null>(null);
  const [message, setMessage] = useState("");
  const balance = rewardBalance(progress);
  const offer = rewardOffers.find((item) => item.id === selected);
  return <section className="mt-4 space-y-4" aria-labelledby="reward-title">
    <div className="rounded-3xl bg-[#092b4f] p-5 text-white sm:p-8">
      <p className="text-sm font-bold text-[#ffcb92]">Portefeuille · Démonstration</p>
      <h2 id="reward-title" className="mt-2 font-display text-3xl font-bold">{balance} points disponibles</h2>
      <p className="mt-2 text-sm text-[#dbe8f6]">Un avis simulé rapporte 10 points, une seule fois par exemple. Le choix « Je passe » ne rapporte rien. Les missions en attente ne donnent pas encore de points.</p>
    </div>
    <p className={subtle}>Seuil commun : 100 points par échange. Offres fictives, sans partenariat ni transfert de crédit réel.</p>
    <div className="grid gap-3 sm:grid-cols-2">{rewardOffers.map((item) => <article className={`${panel} p-5`} key={item.id}>
      <span className="grid size-11 place-items-center rounded-xl bg-orange-50 text-brand-blue"><Icon name={item.icon} /></span>
      <h3 className="mt-3 font-display text-lg font-bold text-brand-blue">{item.title}</h3>
      <p className="mt-1 text-sm font-semibold text-slate-700">{item.value} · {item.cost} points</p>
      <Button className="mt-4" variant="secondary" disabled={balance < item.cost} onClick={() => { setMessage(""); setSelected(item.id); }}>{balance < item.cost ? `${item.cost - balance} points manquants` : "Simuler l’échange"}</Button>
    </article>)}</div>
    {offer && <div className={`${panel} p-5`} aria-labelledby="exchange-confirm">
      <h3 id="exchange-confirm" className={labelStyle}>Confirmer : {offer.title}</h3>
      <p className={`${subtle} mt-2`}>{offer.cost} points seront déduits de ton solde de démonstration. Aucun numéro ni paiement n’est demandé.</p>
      <div className="mt-3 flex flex-wrap gap-2"><Button variant="secondary" onClick={() => setSelected(null)}>Annuler</Button><Button className="!text-[#092b4f]" disabled={balance < offer.cost} onClick={() => { onExchange(offer.id); setSelected(null); setMessage("Échange simulé confirmé. Aucun crédit ni pass n’a été envoyé."); }}>Confirmer l’échange simulé</Button></div>
    </div>}
    {message && <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm font-semibold text-emerald-900">{message}</p>}
    <div className={`${panel} p-5`}><h3 className={labelStyle}>Historique · {progress.exchanges.length} échange(s)</h3>
      {progress.exchanges.length ? <ul className="mt-2 divide-y divide-slate-200">{progress.exchanges.map((id, index) => {
        const item = rewardOffers.find((entry) => entry.id === id)!;
        return <li className="flex flex-wrap justify-between gap-2 py-3 text-sm" key={`${id}-${index}`}><span>{item.title} · {item.value}</span><strong className="text-brand-blue">−{item.cost} points · Simulé</strong></li>;
      })}</ul> : <p className={`${subtle} mt-2`}>Aucun échange simulé pour le moment.</p>}
    </div>
  </section>;
}

function Profile({ openGamePreferences, replayWelcome, language, guideId, nickname, progress, onExchange }: { openGamePreferences: () => void; replayWelcome: () => void; language: Language; guideId: GuideId; nickname: string; progress: DemoProgress; onExchange: (id: RewardId) => void }) {
  const [section, setSection] = useState<"activity" | "rewards">("activity");
  const metrics = [
    { label: "Réputation", value: "92/100", detail: "Fiabilité des validations", icon: "shield" },
    { label: "Série en cours", value: "6 jours", detail: "Record : 14 jours", icon: "flame" },
  ] satisfies { label: string; value: string; detail: string; icon: IconName }[];
  const activity = [
    { label: "Missions simulées", value: Object.keys(progress.played).length, icon: "mic" },
    { label: "Avis simulés", value: Object.values(progress.reviews).filter((vote) => vote !== "Je passe").length, icon: "check" },
    { label: "Échanges simulés", value: progress.exchanges.length, icon: "trophy" },
  ] satisfies { label: string; value: number; icon: IconName }[];
  return (
    <main className="page profile-page">
      <section className="relative isolate overflow-hidden rounded-3xl bg-[#092b4f] px-5 py-6 text-white sm:px-8 sm:py-9">
        <img src="/world-salutations.webp" alt="" className="absolute inset-y-0 right-0 -z-20 h-full w-full object-cover sm:w-3/4" onError={(event) => { event.currentTarget.hidden = true; }} />
        <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#092b4f] via-[#092b4f]/95 to-[#092b4f]/55" />
        <p className="text-sm font-bold text-[#ffcb92]">Mon profil · Démonstration</p>
        <div className="mt-4 flex flex-wrap items-center gap-4 sm:gap-5">
          <div className="rounded-full border-2 border-[#ffcb92] p-1"><UserAvatar src="/avatar-1.webp" name={nickname} size="medium" /></div>
          <div className="min-w-0">
            <h1 className="break-words font-display text-3xl font-bold tracking-tight sm:text-5xl">{nickname}</h1>
            <p className="mt-1 text-sm text-[#dbe8f6]">Conakry · Explorateur</p>
          </div>
        </div>
        <div className="mt-5 max-w-lg rounded-2xl border border-white/25 bg-[#071f39] p-4">
          <div className="flex flex-wrap justify-between gap-2 text-sm font-bold">
            <span>Niveau 8</span><span className="text-[#ffcb92]">1 840 / 2 200 XP</span>
          </div>
          <div className="progress progress--light my-3" role="progressbar" aria-label="Progression vers le niveau 9" aria-valuenow={1840} aria-valuemin={0} aria-valuemax={2200}><i style={{ width: `${1840 / 2200 * 100}%` }} /></div>
          <p className="text-sm text-[#dbe8f6]">Encore 360 XP avant le niveau 9</p>
        </div>
      </section>
      <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Sections du profil">
        {([["activity", "Mon activité"], ["rewards", "Récompenses"]] as const).map(([id, title]) => <button key={id} aria-pressed={section === id} onClick={() => setSection(id)} className={`min-h-11 rounded-xl border px-4 text-sm font-bold ${section === id ? "border-brand-blue bg-brand-blue text-white" : "border-slate-200 bg-white text-brand-blue"}`}>{title}{id === "rewards" ? ` · ${rewardBalance(progress)} pts` : ""}</button>)}
      </div>
      {section === "rewards" ? <Rewards progress={progress} onExchange={onExchange} /> : <>
      <div className="mt-4 grid grid-cols-2 gap-3 sm:gap-4">
        {metrics.map((item) => (
          <article className={`${panel} min-w-0 p-4 sm:p-5`} key={item.label}>
            <span className="inline-flex items-center gap-2 text-sm font-bold text-brand-blue"><Icon name={item.icon} size={18} />{item.label}</span>
            <strong className="mt-2 block font-display text-xl text-brand-blue sm:text-2xl">{item.value}</strong>
            <p className={subtle}>{item.detail}</p>
          </article>
        ))}
      </div>
      <div className="mt-4 grid gap-4 md:grid-cols-2">
        <section className={`${panel} p-4 sm:p-6`}>
          <h2 className="font-display text-xl font-bold text-brand-blue">Mes contributions</h2>
          <ul className="mt-3 divide-y divide-slate-200">
            {activity.map((item) => (
              <li className="flex items-center gap-3 py-3 text-sm" key={item.label}>
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[#e9f0f7] text-brand-blue"><Icon name={item.icon} size={18} /></span>
                <span className="flex-1 font-semibold">{item.label}</span>
                <strong className="text-brand-blue tabular-nums">{item.value}</strong>
              </li>
            ))}
          </ul>
        </section>
        <section className={`${panel} p-4 sm:p-6`}>
          <h2 className="font-display text-xl font-bold text-brand-blue">Mon expérience</h2>
          <dl className="mt-3 divide-y divide-slate-200 text-sm">
            <div className="flex flex-wrap justify-between gap-2 py-3"><dt>Langue de jeu</dt><dd className="font-bold text-brand-blue">{language}</dd></div>
            <div className="flex flex-wrap justify-between gap-2 py-3"><dt>Langue de l’interface</dt><dd className="font-bold text-brand-blue">Français</dd></div>
            <div className="flex items-center justify-between gap-2 py-2"><dt>Guide choisi</dt><dd className="flex items-center gap-2 font-bold text-brand-blue"><UserAvatar src={guides[guideId].avatar} name={guides[guideId].name} size="small" />{guides[guideId].name}</dd></div>
          </dl>
          <div className="mt-3 flex flex-wrap gap-2">
            <Button variant="secondary" onClick={openGamePreferences}>Modifier mes préférences</Button>
            <Button variant="ghost" icon="redo" onClick={replayWelcome}>Revoir l’introduction</Button>
          </div>
        </section>
      </div>
      <details className={`${panel} mt-4 px-4 sm:px-6`}>
        <summary className="min-h-11 cursor-pointer py-3.5 text-sm font-bold text-brand-blue">Confidentialité de ma voix</summary>
        <p className={`${subtle} pb-4`}>Les préférences restent sur cet appareil. Les réponses vocales ne sont pas envoyées et restent disponibles uniquement pendant la session.</p>
      </details>
      </>}
    </main>
  );
}

const rankingUsers = [
  {
    name: "Aïssatou D.",
    city: "Kindia",
    avatar: "/avatar-2.webp",
    xp: 3280,
    level: 12,
    reputation: 96,
    delta: 2,
    online: true,
  },
  {
    name: "Ibrahima S.",
    city: "Conakry",
    avatar: "/avatar-3.webp",
    xp: 3115,
    level: 11,
    reputation: 94,
    delta: 0,
    online: true,
  },
  {
    name: "M’Mah C.",
    city: "Nzérékoré",
    avatar: "/avatar-4.webp",
    xp: 2980,
    level: 11,
    reputation: 98,
    delta: 4,
    online: false,
  },
  {
    name: "Mamadou K.",
    city: "Conakry",
    avatar: "/avatar-1.webp",
    xp: 1840,
    level: 8,
    reputation: 92,
    delta: 6,
    online: true,
    current: true,
  },
  {
    name: "Boubacar B.",
    city: "Labé",
    avatar: "/avatar-5.webp",
    xp: 1765,
    level: 8,
    reputation: 97,
    delta: -1,
    online: false,
  },
  {
    name: "Nènè F.",
    city: "Kankan",
    avatar: "/avatar-6.webp",
    xp: 1690,
    level: 7,
    reputation: 95,
    delta: 3,
    online: true,
  },
];

function getRanking(period: "jour" | "semaine" | "mois", language: string) {
  const multipliers = { jour: 1, semaine: 3.4, mois: 8.2 };
  const multiplier = multipliers[period];
  const entries = [["Soussou", "Malinké"], ["Pular", "Soussou"], ["Kissi", "Malinké"], ["Soussou"], ["Pular"], ["Malinké", "Kissi"]];
  return rankingUsers.map((user, index) => ({
    ...user,
    leagues: entries[index],
    xp: Math.round(user.xp * multiplier + (period === "jour" ? 0 : (index % 3) * 240)),
  })).filter((user) => language === "Toutes" || user.leagues.includes(language)).sort((a, b) => b.xp - a.xp);
}

function Leaderboard({ nickname }: { nickname: string }) {
  const [period, setPeriod] = useState<"jour" | "semaine" | "mois">("jour");
  const [language, setLanguage] = useState("Toutes");
  const rankedUsers = getRanking(period, language).map((user) => ({ ...user, name: user.current ? nickname : user.name }));
  const podium = rankedUsers.slice(0, 3);
  const personalRank = rankedUsers.findIndex((user) => user.current);
  const remaining = rankedUsers.slice(3);

  return (
    <main className="page leaderboard-page">
      <div className="overflow-hidden rounded-3xl bg-[#092b4f] text-white shadow-xl shadow-blue-950/10">
        <header className="flex flex-wrap items-start justify-between gap-4 px-4 pt-6 sm:px-8 sm:pt-8">
          <div>
            <p className="text-sm font-bold text-[#ffcb92]">Communauté AFALA</p>
            <h1 className="mt-1 font-display text-3xl font-bold tracking-tight sm:text-5xl">Classement</h1>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full border border-white/25 px-3 py-2 text-sm font-semibold"><Icon name="trophy" size={17} /> Démonstration</span>
        </header>
        <div className="grid gap-3 px-4 pt-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:px-8">
          <div className="grid grid-cols-3 gap-1 rounded-xl border border-white/20 bg-[#071f39] p-1 sm:w-fit" role="group" aria-label="Période du classement">
          {(["jour", "semaine", "mois"] as const).map((item) => (
            <button
              key={item}
              aria-pressed={period === item}
              className={`min-h-11 rounded-lg px-2 text-sm font-bold sm:px-4 ${period === item ? "bg-brand-orange text-[#092b4f]" : "text-white hover:bg-white/10"}`}
              onClick={() => setPeriod(item)}
            >
              {item === "jour" ? "Aujourd’hui" : item === "semaine" ? "Semaine" : "Mois"}
            </button>
          ))}
        </div>
        <label className="flex items-center gap-3 text-sm font-semibold">
          Langue
          <select className="min-h-11 min-w-0 flex-1 rounded-xl border border-white/30 bg-[#071f39] px-3 text-white sm:min-w-40" value={language} onChange={(event) => setLanguage(event.target.value)}>
            <option value="Toutes">Toutes les langues</option>
            {languages.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
      </div>

      <section className="mt-3 bg-[radial-gradient(ellipse_at_bottom,#20588b_0%,transparent_72%)] px-3 pt-7 sm:px-8 sm:pt-10" aria-label="Podium">
        <ol className={`mx-auto grid max-w-2xl items-end gap-1.5 sm:gap-4 ${podium.length === 3 ? "grid-cols-3" : podium.length === 2 ? "grid-cols-2" : "grid-cols-1"}`}>
          {podium.map((user, index) => {
            const rank = index + 1;
            const first = rank === 1;
            const placement = podium.length >= 2 ? first ? "col-start-2" : rank === 2 ? "col-start-1" : "col-start-3" : "";
            return (
              <li className={`row-start-1 flex min-w-0 flex-col items-center text-center ${placement}`} key={user.name}>
                <div className={`relative w-fit rounded-full p-0.5 ${first ? "bg-brand-orange" : "bg-[#9fbbd5]"}`}>
                  <SceneImage src={user.avatar} alt="" className={`rounded-full object-cover ${first ? "size-16 sm:size-24" : "size-12 sm:size-19"}`} />
                  <span className={`absolute -right-1 -top-1 grid size-7 place-items-center rounded-full border-2 border-[#092b4f] ${first ? "bg-brand-orange text-[#092b4f]" : "bg-[#dbe8f6] text-brand-blue"}`}>
                    <Icon name={first ? "trophy" : "star"} size={14} />
                  </span>
                </div>
                <strong className="mt-2 w-full break-words px-0.5 text-sm sm:text-base">{user.name}</strong>
                <span className={`my-2 whitespace-nowrap rounded-md px-1.5 py-1 text-sm font-extrabold tabular-nums sm:px-3 ${first ? "bg-brand-orange text-[#092b4f]" : "bg-[#dbe8f6] text-[#092b4f]"}`}>{user.xp.toLocaleString("fr-FR")} XP</span>
                <div className={`grid w-full place-items-center font-display text-3xl font-bold [clip-path:polygon(12%_0,88%_0,100%_23%,100%_100%,0_100%,0_23%)] sm:text-5xl ${first ? "h-24 bg-gradient-to-b from-[#2a5f91] to-[#102d51] text-[#ffcb92] sm:h-32" : rank === 2 ? "h-16 bg-gradient-to-b from-[#244e79] to-[#102d51] text-white sm:h-24" : "h-13 bg-gradient-to-b from-[#244e79] to-[#102d51] text-white sm:h-18"}`}>
                  <span><span className="sr-only">Place </span>{rank}</span>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="bg-[#071f39] px-4 pb-5 pt-5 sm:px-8" aria-labelledby="ranking-results">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="ranking-results" className="font-display text-lg font-bold">{remaining.length ? "À la suite du podium" : "Résultats du filtre"}</h2>
          <span className="text-sm text-[#dbe8f6]">{rankedUsers.length} profils</span>
        </div>
        {remaining.length ? <ol start={4} className="mt-2 divide-y divide-white/15">
          {remaining.map((user, index) => (
            <li className={`grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-2 px-1 py-3 sm:gap-4 ${user.current ? "rounded-xl bg-white/10" : ""}`} key={user.avatar}>
              <span className="text-sm font-bold text-[#dbe8f6]">{index + 4}</span>
              <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                <UserAvatar src={user.avatar} name={user.name} size="small" />
                <div className="min-w-0">
                  <strong className="break-words text-sm">{user.name}{user.current ? " · Toi" : ""}</strong>
                  <p className="text-sm text-[#dbe8f6]">{user.city} · Niv. {user.level}</p>
                </div>
              </div>
              <div className="text-right">
                <strong className="whitespace-nowrap text-sm tabular-nums text-[#ffcb92]">{user.xp.toLocaleString("fr-FR")} XP</strong>
                <p className="text-sm text-[#dbe8f6]" aria-label={`Réputation : ${user.reputation} sur 100`}>{user.reputation}/100 <span className="hidden sm:inline">réputation</span></p>
              </div>
            </li>
          ))}
        </ol> : <p className="mt-2 text-sm text-[#dbe8f6]">{podium.length ? "Tous les profils de cette sélection sont sur le podium." : "Aucun profil ne correspond à cette sélection."}</p>}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/20 px-3 py-3 text-sm" aria-live="polite">
          <strong>Ta position</strong>
          <span className="font-semibold text-[#ffcb92]">{personalRank < 0 ? "Hors de cette sélection" : `#${personalRank + 1} sur ${rankedUsers.length}`}</span>
          </div>
      </section>
      </div>
      <p className={`${subtle} mt-4 text-center`}>Profils fictifs · Ce classement n’est pas connecté à des comptes réels.</p>
    </main>
  );
}

function Welcome({ onDone, language, setLanguage, nickname }: { onDone: (nickname: string, destination?: Screen) => void; language: Language; setLanguage: (language: Language) => void; nickname: string }) {
  const [step, setStep] = useState(0);
  const [goal, setGoal] = useState<"home" | "worlds" | "validate">("home");
  const [draft, setDraft] = useState(nickname);
  const [error, setError] = useState("");
  const heading = useRef<HTMLHeadingElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const goTo = (next: number) => {
    setStep(next);
    setError("");
    window.scrollTo({ top: 0, behavior: "instant" });
  };
  useEffect(() => { heading.current?.focus({ preventScroll: true }); }, [step]);
  const content = [
    {
      tag: "BIENVENUE DANS AFALA",
      title: "Ta voix fait vivre nos langues.",
      text: "Joue, parle et contribue à préserver la richesse linguistique de la Guinée.",
      action: "Découvrir AFALA",
    },
    {
      tag: "CHOISIS TON AVENTURE",
      title: "Quelle langue veux-tu pratiquer ?",
      text: "Tu pourras en ajouter d’autres à tout moment.",
      action: "Continuer",
    },
    {
      tag: "UNE EXPÉRIENCE POUR TOI",
      title: "Comment veux-tu participer ?",
      text: "Tes choix adaptent les missions, jamais ton accès aux mondes.",
      action: "Continuer",
    },
    {
      tag: "TON PROFIL",
      title: "Quel est ton pseudo ?",
      text: "C’est le nom qui apparaîtra sur ton profil. Choisis un pseudo plutôt que ton nom complet.",
      action: "Entrer dans AFALA",
    },
  ];
  const current = content[step];
  return (
    <main className="flex min-h-dvh flex-col bg-[#f4f7fb] pb-[env(safe-area-inset-bottom)]">
      <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-3 gap-y-1 border-b border-slate-200 bg-white px-4 py-2 sm:px-8 sm:py-3 [&_.brand]:!min-w-0 [&_.brand]:!shrink [&_.brand_img]:!max-w-full [&_.brand_small]:!block [&_.brand_small]:!text-center [&_.brand_small]:!text-xs [&_.brand_small]:!tracking-normal">
        <Brand tagline="PARLONS NOS LANGUES C'EST MIEUX" taglineClass="!text-[rgb(0,2,4)]" />
        {step < 3 && <button type="button" className="ml-auto min-h-11 text-right text-sm font-bold text-brand-blue" onClick={() => goTo(3)}>Aller au profil</button>}
      </header>
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-3 p-3 sm:p-6 md:grid md:flex-none md:grid-cols-[minmax(0,0.85fr)_minmax(0,1fr)] md:gap-5 md:p-8">
        {step === 0 && (
          <div className="grid min-w-0 shrink-0 grid-cols-[minmax(0,2fr)_minmax(0,3fr)] overflow-hidden rounded-2xl bg-brand-blue md:hidden">
            <SceneImage src="/afala-guide.png" alt="Aïssatou, ton guide AFALA" className="h-[clamp(7rem,24dvh,15rem)] w-full object-cover object-[50%_20%]" />
            <div className="relative grid min-w-0 content-center bg-[#123b67]">
              <img src="/afala-voix-guinee.webp" alt="Des ondes vocales se propagent vers la carte de la Guinée" className="w-full object-contain" onError={(event) => { event.currentTarget.hidden = true; }} />
            </div>
          </div>
        )}
        <figure className="relative isolate hidden min-w-0 overflow-hidden rounded-3xl bg-[#e5dfd4] md:block md:min-h-[30rem]">
          <SceneImage src="/afala-guide.png" alt="Aïssatou, ton guide AFALA" className="absolute inset-0 size-full object-cover object-[center_22%]" />
          <figcaption className="absolute inset-x-0 bottom-0 bg-[#092b4f] px-6 py-3 text-sm font-semibold text-white">Aïssatou · Guide AFALA</figcaption>
        </figure>
      <section className="flex min-w-0 flex-1 flex-col rounded-2xl border border-slate-200 bg-white shadow-sm md:rounded-3xl">
        <div className="relative isolate hidden h-44 overflow-hidden rounded-t-3xl bg-[#123b67] md:block">
          <img src="/afala-voix-guinee.webp" alt="Des ondes vocales se propagent vers la carte de la Guinée" className="absolute inset-0 -z-10 size-full object-cover object-[center_45%]" onError={(event) => { event.currentTarget.hidden = true; }} />
          <p className="absolute bottom-3 left-6 rounded-full bg-[#092b4f] px-3 py-1 text-sm font-bold text-white">Guinée · Une diversité de voix</p>
        </div>
        <form className="flex min-w-0 flex-1 flex-col gap-4 p-4 sm:p-6" onSubmit={(event) => {
          event.preventDefault();
          if (step < 3) { goTo(step + 1); return; }
          const clean = draft.trim().replace(/\s+/g, " ");
          if (clean.length < 2 || !/[\p{L}\p{N}]/u.test(clean)) {
            setError("Ajoute au moins deux caractères, dont une lettre ou un chiffre.");
            input.current?.focus();
            return;
          }
          onDone(clean, goal);
        }}>
        <div className="space-y-2">
          <p className={labelStyle}>Étape {step + 1} sur 4</p>
          <div className="grid grid-cols-4 gap-2" role="progressbar" aria-label="Progression de l’introduction" aria-valuenow={step + 1} aria-valuemin={0} aria-valuemax={4}>
            {content.map((item, index) => <span key={item.tag} className={`h-1.5 rounded-full ${index <= step ? "bg-brand-orange" : "bg-slate-200"}`} />)}
          </div>
        </div>
        <div className="space-y-2">
        <p className={subtle}>{current.tag}</p>
        <h1 ref={heading} tabIndex={-1} className="break-words font-display text-2xl font-bold leading-tight tracking-tight text-brand-blue sm:text-3xl lg:text-4xl">{current.title}</h1>
        <p className={subtle}>{current.text}</p>
        </div>
        {step === 1 && (
          <div className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-2">
            {languages.map((option) => <button type="button" key={option} aria-pressed={option === language} onClick={() => setLanguage(option)} className={`min-h-12 rounded-xl border px-3 text-left text-sm font-bold text-brand-blue ${option === language ? "border-brand-blue bg-blue-50" : "border-slate-200"}`}>{option}{option === language ? " ✓" : ""}</button>)}
          </div>
        )}
        {step === 2 && (
          <div className="grid gap-2">
            {([["home", "home", "Découvrir mon espace"], ["worlds", "mic", "Jouer et découvrir les missions"], ["validate", "volume", "Découvrir la validation"]] as const).map(([id, icon, label]) => <button type="button" key={id} aria-pressed={id === goal} onClick={() => setGoal(id)} className={`flex min-h-12 items-center gap-3 rounded-xl border px-3 text-left text-sm font-bold text-brand-blue ${id === goal ? "border-brand-blue bg-blue-50" : "border-slate-200"}`}><Icon name={icon} size={18} />{label}</button>)}
          </div>
        )}
        {step === 3 && <div className="space-y-2">
          <div className="flex items-center gap-3 rounded-xl bg-[#eef3f8] p-3"><UserAvatar src="/avatar-1.webp" name="l’avatar par défaut" size="small" /><span className={labelStyle}>Ton avatar par défaut</span></div>
          <label className={`block ${labelStyle}`} htmlFor="player-nickname">Pseudo</label>
          <input ref={input} id="player-nickname" className="min-h-12 w-full min-w-0 scroll-m-4 rounded-xl border border-slate-400 px-3 text-base text-brand-blue" placeholder="Ex. VoixDuFouta" value={draft} maxLength={24} autoComplete="nickname" aria-invalid={!!error} aria-describedby={error ? "nickname-help nickname-error" : "nickname-help"} onChange={(event) => { setDraft(event.target.value); setError(""); }} />
          <p id="nickname-help" className={subtle}>2 à 24 caractères. Ton pseudo est gardé sur cet appareil.</p>
          {error && <p id="nickname-error" role="alert" className="text-sm font-semibold text-red-800">{error}</p>}
        </div>}
        <div className="mt-auto flex flex-wrap gap-2 pt-2 md:mt-0">
          {step > 0 && <button type="button" className="button button--secondary !px-3 text-sm sm:!px-5" onClick={() => goTo(step - 1)}>Retour</button>}
          <button type="submit" className="button button--primary min-w-0 flex-1 !px-3 text-sm !text-[#092b4f] sm:flex-none sm:!px-5">{current.action}</button>
        </div>
        </form>
      </section>
      </div>
    </main>
  );
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("home");
  const [demo, setDemo] = useState<DemoProgress>({ played: {}, reviews: {}, exchanges: [] });
  const [missionIndex, setMissionIndex] = useState(0);
  const [nickname, setNickname] = useState(() => localStorage.getItem("afala-nickname")?.trim().slice(0, 24) ?? "");
  const [onboarded, setOnboarded] = useState(
    () => localStorage.getItem("afala-onboarded") === "yes" && nickname.length >= 2,
  );
  const [take, setTake] = useState<LocalTake | null>(null);
  const [language, setLanguage] = useState<Language>(() => languages.find((item) => item === localStorage.getItem("afala-language")) ?? "Soussou");
  const updateLanguage = (value: Language) => {
    setLanguage(value);
    localStorage.setItem("afala-language", value);
  };
  useEffect(() => () => { if (take) URL.revokeObjectURL(take.url); }, [take]);
  const [selectedWorldId, setSelectedWorldId] = useState("01");
  const [experienceMode, setExperienceMode] = useState<ExperienceMode>(
    () => (localStorage.getItem("afala-experience-mode") as ExperienceMode) || "equilibre",
  );
  const [guideId, setGuideId] = useState<GuideId>(
    () => (localStorage.getItem("afala-guide") as GuideId) || "aissatou",
  );
  const [gamePreferencesOpen, setGamePreferencesOpen] = useState(false);
  const selectedWorld = worlds.find((world) => world.id === selectedWorldId) || worlds[0];
  const updateMode = (mode: ExperienceMode) => {
    setExperienceMode(mode);
    localStorage.setItem("afala-experience-mode", mode);
  };
  const updateGuide = (guide: GuideId) => {
    setGuideId(guide);
    localStorage.setItem("afala-guide", guide);
  };
  const startWorld = (worldId: string) => {
    const next = missions[worldId].findIndex((_, index) => !demo.played[worldKey(language, worldId) + index]);
    setMissionIndex(Math.max(0, next));
    setSelectedWorldId(worldId);
    setScreen("record");
    window.scrollTo(0, 0);
  };
  const missionKey = worldKey(language, selectedWorld.id) + missionIndex;
  const remaining = demoMode ? worlds.length * missionTotal - demoCount(demo.reviews, `${language}:`) : 0;
  const reviewDemo = (key: string, vote: string) => setDemo((previous) => previous.reviews[key] && previous.reviews[key] !== "Je passe" ? previous : { ...previous, reviews: { ...previous.reviews, [key]: vote } });
  const exchangeDemo = (id: RewardId) => setDemo((previous) => {
    const offer = rewardOffers.find((item) => item.id === id);
    return offer && rewardBalance(previous) >= offer.cost ? { ...previous, exchanges: [...previous.exchanges, id] } : previous;
  });
  const finishOnboarding = (name: string, destination: Screen = "home") => {
    localStorage.setItem("afala-nickname", name);
    localStorage.setItem("afala-onboarded", "yes");
    setNickname(name);
    setOnboarded(true);
    setScreen(destination);
    window.scrollTo(0, 0);
  };
  if (!onboarded) return <Welcome onDone={finishOnboarding} language={language} setLanguage={updateLanguage} nickname={nickname} />;
  if (screen === "record")
    return (
      <RecordScreen
        key={missionKey}
        back={() => setScreen("worlds")}
        onRecorded={setTake}
        world={selectedWorld}
        mode={experienceMode}
        guideId={guideId}
        language={language}
        missionIndex={missionIndex}
        playedCount={demoCount(demo.played, worldKey(language, selectedWorld.id))}
        onDemoComplete={() => setDemo((previous) => previous.played[missionKey] ? previous : { ...previous, played: { ...previous.played, [missionKey]: true } })}
        onNext={() => { setMissionIndex((index) => Math.min(missionTotal - 1, index + 1)); window.scrollTo(0, 0); }}
      />
    );
  return (
    <div className="app-shell [&_.page-title_h1]:!font-display [&_.page-title_h1]:!text-3xl [&_.page-title_h1]:!font-bold [&_.hero_h1]:!font-display [&_.hero_h1]:!text-3xl [&_.hero_h1]:!font-bold sm:[&_.hero_h1]:!text-5xl">
      <AppHeader onProfile={() => setScreen("profile")} nickname={nickname} />
      <div className="desktop-rail">
        <Brand compact />
        {(["home", "worlds", "validate", "leaderboard", "profile"] as Screen[]).map((item) => (
          <button
            key={item}
            className={screen === item ? "active" : ""}
            onClick={() => setScreen(item)}
            aria-label={item}
          >
            <Icon
              name={
                item === "home"
                  ? "home"
                  : item === "worlds"
                    ? "play"
                    : item === "validate"
                      ? "check"
                      : item === "leaderboard"
                        ? "trophy"
                        : "user"
              }
            />
          </button>
        ))}
      </div>
      {screen === "home" && <Home go={setScreen} language={language} startWorld={startWorld} nickname={nickname} played={demo.played} remaining={remaining} />}
      {screen === "worlds" && (
        <Worlds
          mode={experienceMode}
          guideId={guideId}
          setMode={updateMode}
          setGuideId={updateGuide}
          startWorld={startWorld}
          preferencesOpen={gamePreferencesOpen}
          setPreferencesOpen={setGamePreferencesOpen}
          language={language}
          setLanguage={updateLanguage}
          played={demo.played}
        />
      )}
      {screen === "validate" && (demoMode ? <DemoValidation language={language} reviews={demo.reviews} onVote={reviewDemo} /> : <Validation take={take} />)}
      {screen === "leaderboard" && <Leaderboard nickname={nickname} />}
      {screen === "profile" && (
        <Profile
          language={language}
          guideId={guideId}
          nickname={nickname}
          progress={demo}
          onExchange={exchangeDemo}
          replayWelcome={() => {
            setOnboarded(false);
            window.scrollTo(0, 0);
          }}
          openGamePreferences={() => {
            setGamePreferencesOpen(true);
            setScreen("worlds");
          }}
        />
      )}
      <BottomNav screen={screen} setScreen={setScreen} remaining={remaining} />
    </div>
  );
}
