import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { motion } from "framer-motion";
import { HandHeart, Users, ScanLine } from "lucide-react";

export const Route = createFileRoute("/spesa-sospesa")({
  head: () => ({
    meta: [
      { title: "Spesa Sospesa — Salva Pasti" },
      {
        name: "description",
        content:
          "Ispirata al caffè sospeso napoletano: tu doni, un'associazione la assegna a una famiglia, che la ritira in un negozio partner.",
      },
      { property: "og:title", content: "Spesa Sospesa — Salva Pasti" },
      {
        property: "og:description",
        content:
          "Ispirata al caffè sospeso napoletano: tu doni, un'associazione la assegna a una famiglia, che la ritira in un negozio partner.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
    links: [
      { rel: "canonical", href: "https://salvapasti.lovable.app/spesa-sospesa" },
    ],
  }),
  component: SpesaSospesa,
});

const AMMONTARI = [5, 10, 20] as const;
const MINIMO = 2;

const PASSAGGI = [
  {
    icon: HandHeart,
    titolo: "Tu doni",
    testo:
      "Scegli un importo: 5€, 10€, 20€ o quello che vuoi tu, da 2€ in su. È una spesa in sospeso, come il caffè sospeso napoletano.",
  },
  {
    icon: Users,
    titolo: "L'associazione assegna il credito a una famiglia",
    testo:
      "Un'associazione partner verifica la necessità e assegna il credito a una famiglia del territorio.",
  },
  {
    icon: ScanLine,
    titolo: "La famiglia fa la spesa con un codice QR",
    testo:
      "La famiglia riceve un codice QR e lo mostra alla cassa di un negozio partner: la spesa è pagata.",
  },
];

function SpesaSospesa() {
  const [importo, setImporto] = useState<number | null>(5);
  const [libero, setLibero] = useState("");
  const [errore, setErrore] = useState<string | null>(null);
  const [messaggio, setMessaggio] = useState<string | null>(null);

  const scegliAmmontare = (n: number) => {
    setImporto(n);
    setLibero("");
    setErrore(null);
    setMessaggio(null);
  };

  const cambiaLibero = (v: string) => {
    setLibero(v);
    setImporto(null);
    setErrore(null);
    setMessaggio(null);
  };

  const dona = () => {
    setErrore(null);
    setMessaggio(null);

    const valore =
      importo ??
      (libero.trim() === ""
        ? null
        : Number(libero.replace(",", ".")));

    if (valore == null || Number.isNaN(valore)) {
      setErrore("Scegli un importo o scrivine uno libero.");
      return;
    }
    if (valore < MINIMO) {
      setErrore(`L'importo minimo è ${MINIMO}€.`);
      return;
    }

    setMessaggio("Funzione in arrivo");
  };

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-2xl px-6 py-20">
        <Link
          to="/"
          className="text-sm text-muted-foreground transition-colors hover:text-foreground"
        >
          ← Torna alla home
        </Link>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mt-8"
        >
          <p className="text-sm font-medium uppercase tracking-widest text-sage">
            Spesa Sospesa
          </p>
          <h1 className="mt-3 text-balance text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Dona una spesa a chi ne ha bisogno
          </h1>
          <p className="mt-4 text-lg text-muted-foreground">
            Ispirata al caffè sospeso napoletano: tu doni, un'associazione la
            assegna a una famiglia, che la ritira in un negozio partner.
          </p>
        </motion.div>

        <div className="mt-10 rounded-2xl border border-border bg-card p-6 sm:p-8">
          <p className="text-sm font-medium text-foreground">
            Scegli un importo
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {AMMONTARI.map((n) => {
              const attivo = importo === n;
              return (
                <button
                  key={n}
                  type="button"
                  onClick={() => scegliAmmontare(n)}
                  aria-pressed={attivo}
                  className={`inline-flex min-w-[96px] items-center justify-center rounded-full px-6 py-3 text-base font-semibold transition-all ${
                    attivo
                      ? "bg-primary text-primary-foreground shadow-lg shadow-primary/20"
                      : "border border-border bg-background text-foreground hover:bg-muted"
                  }`}
                >
                  {n}€
                </button>
              );
            })}
          </div>

          <label
            htmlFor="importo-libero"
            className="mt-6 block text-sm font-medium text-foreground"
          >
            Importo libero
          </label>
          <div className="relative mt-2 max-w-[240px]">
            <input
              id="importo-libero"
              type="number"
              inputMode="decimal"
              min={MINIMO}
              step="0.5"
              value={libero}
              onChange={(e) => cambiaLibero(e.target.value)}
              placeholder="Es. 7"
              className="w-full rounded-lg border border-border bg-background px-4 py-3 pr-9 text-foreground outline-none transition-colors focus:border-primary"
            />
            <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground">
              €
            </span>
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Importo minimo {MINIMO}€.
          </p>

          {errore && (
            <div className="mt-4 rounded-lg border border-destructive/40 bg-destructive/5 px-4 py-3 text-sm text-destructive">
              {errore}
            </div>
          )}

          <button
            type="button"
            onClick={dona}
            className="mt-6 inline-flex w-full items-center justify-center rounded-full bg-primary px-8 py-3.5 text-base font-semibold text-primary-foreground transition-all hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/20"
          >
            Dona
          </button>

          {messaggio && (
            <div className="mt-4 rounded-lg border border-sage/40 bg-sage/5 px-4 py-3 text-sm font-medium text-foreground">
              {messaggio}
            </div>
          )}
        </div>

        <div className="mt-12">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            Come funziona
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            {PASSAGGI.map((p, i) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.titolo}
                  className="rounded-2xl border border-border bg-card p-6"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-sage/10 text-sage">
                      <Icon className="h-5 w-5" aria-hidden />
                    </span>
                    <span className="text-sm font-semibold text-muted-foreground">
                      {i + 1}
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-semibold text-foreground">
                    {p.titolo}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                    {p.testo}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </main>
  );
}
