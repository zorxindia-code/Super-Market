/** White card with a title row, shared by every dashboard block. */
export default function Panel({ title, note, action, className = '', children }) {
  return (
    <section className={`flex flex-col rounded-2xl bg-white p-5 shadow-[0_10px_30px_-20px_rgb(47_81_41/0.5)] sm:p-6 ${className}`}>
      <header className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-lg font-bold text-forest-dark">{title}</h2>
          {note && <p className="text-xs text-ink/50">{note}</p>}
        </div>
        {action}
      </header>
      {children}
    </section>
  )
}

export const Empty = ({ children }) => <p className="flex flex-1 items-center justify-center py-8 text-center text-sm text-ink/45">{children}</p>
