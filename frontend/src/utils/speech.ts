// Clave donde se guarda la preferencia de voz en el navegador
const VOICE_KEY = 'sipda-voice'

// ¿La voz está activada? Por defecto sí (solo se apaga si el usuario la desactiva)
export function isVoiceEnabled() {
  return localStorage.getItem(VOICE_KEY) !== 'off'
}

export function setVoiceEnabled(enabled: boolean) {
  localStorage.setItem(VOICE_KEY, enabled ? 'on' : 'off')
}

// Lee un texto en voz alta con la voz del navegador (Web Speech API).
// No necesita internet ni librerías: todo ocurre en la computadora
export function speak(text: string) {
  if (!isVoiceEnabled()) return // El usuario la desactivó en Configuración
  if (!('speechSynthesis' in window)) return // Navegador sin soporte: no hace nada
  window.speechSynthesis.cancel() // Corta lo que estuviera diciendo antes
  const utterance = new SpeechSynthesisUtterance(text)
  utterance.lang = 'es-MX'
  window.speechSynthesis.speak(utterance)
}