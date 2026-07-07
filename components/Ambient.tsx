export default function Ambient({ dim = false }: { dim?: boolean }) {
  return (
    <div className={`ambient${dim ? " ambient--dim" : ""}`} aria-hidden="true">
      <div className="strip strip--top" />
      <div className="strip strip--bottom" />
      <div className="strip strip--left" />
      <div className="strip strip--right" />
      <div className="amb-slats" />
      <div className="amb-vignette" />
    </div>
  );
}
