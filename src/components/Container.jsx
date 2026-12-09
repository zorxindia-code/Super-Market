/** Page gutter shared by every section. `wide` drops the max width but keeps the same side padding. */
export default function Container({ children, className = '', wide = false }) {
  return (
    <div className={`mx-auto w-full ${wide ? '' : 'max-w-7xl'} px-4 md:px-6 lg:px-10 ${className}`}>
      {children}
    </div>
  )
}
