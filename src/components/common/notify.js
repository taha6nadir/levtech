// Afficher un message après une action réussie.
export function notify(message) {
  window.dispatchEvent(new CustomEvent('levtech:toast', { detail: message }));
}
