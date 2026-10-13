export function Brand({ dark = false }: { dark?: boolean }) {
  return <span className="inline-flex shrink-0 items-center gap-3">
    <img src="/marca/logo-simbolo.png" alt="" width={40} height={44} className="h-11 w-10 rounded bg-white object-contain p-1" />
    <span className={`text-sm font-semibold leading-tight ${dark ? "text-white" : "text-foreground"}`}>
      Crescimento<br />de Verdade
    </span>
  </span>;
}
