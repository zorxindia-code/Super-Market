// Runs once when the server starts: begin listening for database change events
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { startDbListener } = await import('./server/events.js')
    startDbListener()
  }
}
