import { useEffect, useState } from "react";
import { signedPhotoUrl } from "./fieldTypes";

// Visit proof from the private bucket, opened through a short-lived link.
export default function VisitPhoto({ path, className = "" }: { path: string | null; className?: string }) {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let off = false;
    if (!path) return;
    signedPhotoUrl(path).then((u) => { if (off) return; if (u) setUrl(u); else setFailed(true); });
    return () => { off = true; };
  }, [path]);

  if (!path || failed) return <div className={`flex items-center justify-center bg-border/30 text-xs text-text-muted ${className}`}>No photo</div>;
  if (!url) return <div className={`animate-pulse bg-border/30 ${className}`} />;
  return (
    <a href={url} target="_blank" rel="noreferrer">
      <img src={url} alt="Visit proof" loading="lazy" className={`object-cover ${className}`} />
    </a>
  );
}
