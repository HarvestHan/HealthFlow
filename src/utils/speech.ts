let synth: SpeechSynthesis | null = null
let hasSpokenOnce = false

function getSynth(): SpeechSynthesis | null {
  if (typeof window === 'undefined') return null
  if (!synth) synth = window.speechSynthesis
  return synth
}

/**
 * Find a voice by its exact name.
 */
function findVoiceByName(name: string): SpeechSynthesisVoice | null {
  const s = getSynth()
  if (!s) return null
  return s.getVoices().find((v) => v.name === name) || null
}

/**
 * Auto-select the best Chinese voice.
 */
function findBestChineseVoice(): SpeechSynthesisVoice | null {
  const s = getSynth()
  if (!s) return null
  const voices = s.getVoices()
  if (voices.length === 0) return null

  const preferred = [
    'Microsoft Xiaoxiao',
    'Microsoft Yunxi',
    'Microsoft Xiaoyi',
    'Microsoft Huihui',
    'Microsoft Yaoyao',
    'Tingting',
    'Mei-Jia',
    'Sin-ji',
  ]

  for (const name of preferred) {
    const match = voices.find((v) => v.name.includes(name) && v.lang.startsWith('zh'))
    if (match) return match
  }

  return voices.find((v) => v.lang.startsWith('zh')) || null
}

export interface SpeakOptions {
  text: string
  volume?: number
  voiceName?: string
  rate?: number
  pitch?: number
}

/**
 * Speak the given text aloud using the selected or best available voice.
 */
export function speakReminder(options: SpeakOptions): void {
  const s = getSynth()
  if (!s) return

  s.cancel()

  if (s.getVoices().length === 0 && !hasSpokenOnce) {
    s.addEventListener('voiceschanged', () => doSpeak(options), { once: true })
    hasSpokenOnce = true
    return
  }

  doSpeak(options)
}

function doSpeak(options: SpeakOptions): void {
  const s = getSynth()
  if (!s) return

  const { text, volume = 0.8, voiceName, rate = 0.9, pitch = 1.0 } = options

  const utterance = new SpeechSynthesisUtterance(text)

  // Use selected voice or auto-select best
  let voice: SpeechSynthesisVoice | null = null
  if (voiceName) {
    voice = findVoiceByName(voiceName)
  }
  if (!voice) {
    voice = findBestChineseVoice()
  }

  utterance.voice = voice
  utterance.lang = 'zh-CN'
  utterance.rate = rate
  utterance.pitch = pitch
  utterance.volume = Math.min(1, Math.max(0, volume))

  s.speak(utterance)
}

/**
 * Expose voices for the voice picker UI.
 */
export function getAvailableZhVoices(): SpeechSynthesisVoice[] {
  const s = getSynth()
  if (!s) return []
  return s.getVoices().filter((v) => v.lang.startsWith('zh'))
}
