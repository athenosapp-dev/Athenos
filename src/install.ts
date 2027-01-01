// Zdarzenie instalacji pada raz, zaraz po starcie, więc łapiemy je od razu
interface InstallEvent extends Event {
  prompt: () => Promise<unknown>
}

let pending: InstallEvent | null = null

window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault()
  pending = event as InstallEvent
})

export async function install() {
  if (!pending) return false
  await pending.prompt()
  pending = null
  return true
}
