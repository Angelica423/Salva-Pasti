import { useEffect, useState } from "react";
import QRCode from "qrcode";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { euro } from "@/lib/spesa-schemas";

export function SpesaCreditQr({ code, cents, expires }: { code: string; cents: number; expires: string }) {
  const [image, setImage] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let active = true;
    setImage(null); setFailed(false);
    QRCode.toDataURL(`${window.location.origin}/utilizza-credito?qr=${encodeURIComponent(code)}`, { width: 600, margin: 3 })
      .then((value) => { if (active) setImage(value); })
      .catch(() => { if (active) setFailed(true); });
    return () => { active = false; };
  }, [code]);
  return <div className="flex flex-col items-center gap-4 py-4">
    <p className="text-2xl font-semibold">Spesa da {euro(cents)}</p>
    <div className="flex size-60 items-center justify-center bg-muted">
      {image ? <img src={image} alt="Codice QR monouso della spesa" width={240} height={240} /> : <p className="text-sm">{failed ? "QR non disponibile." : "Generazione QR…"}</p>}
    </div>
    <p className="text-sm text-muted-foreground">Valido fino al {new Date(expires).toLocaleDateString("it-IT")}</p>
    <p className="text-sm font-medium text-terracotta">Credito di prova · non utilizzabile per acquisti reali</p>
    {image && <Button asChild variant="outline"><a href={image} download="salvapasti-credito-spesa.png"><Download aria-hidden />Scarica QR</a></Button>}
  </div>;
}