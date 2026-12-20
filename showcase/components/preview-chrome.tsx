export function PreviewChrome({
  url,
  children,
  dark = false,
}: {
  url: string;
  children: React.ReactNode;
  dark?: boolean;
}) {
  return (
    <div className={`preview-frame ${dark ? "bg-black border-stone-800" : ""}`}>
      <div className={`preview-chrome ${dark ? "bg-stone-950 border-stone-800" : ""}`}>
        <span className="preview-dot" />
        <span className="preview-dot" />
        <span className="preview-dot" />
        <span className={`preview-url ${dark ? "bg-stone-900 border-stone-800 text-stone-400" : ""}`}>
          {url}
        </span>
      </div>
      {children}
    </div>
  );
}
