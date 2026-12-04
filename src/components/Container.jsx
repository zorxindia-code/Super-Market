export default function Container({ children, className = '' }) {
  return (
    <div className={`mx-auto w-full max-w-7xl px-4 md:px-6 lg:px-10 ${className}`}>
      {children}
    </div>
  )
}
