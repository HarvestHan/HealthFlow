import { create } from 'zustand'

export interface VoiceItem {
  name: string
  lang: string
  gender: 'female' | 'male' | 'unknown'
  quality: 'natural' | 'standard'
  description: string
}

interface VoiceState {
  voices: VoiceItem[]
  loaded: boolean
  loadVoices: () => void
}

function classifyVoice(v: SpeechSynthesisVoice): VoiceItem {
  const nameLower = v.name.toLowerCase()
  const lang = v.lang

  // Gender detection
  let gender: 'female' | 'male' | 'unknown' = 'unknown'
  if (/female|woman|girl|xiaoxiao|huihui|yaoyao|xiaoyi|tingting|mei|sin-ji/i.test(v.name)) {
    gender = 'female'
  } else if (/male|man|boy|yunxi|yunyang|kangkang/i.test(v.name)) {
    gender = 'male'
  }

  // Quality detection
  let quality: 'natural' | 'standard' = 'standard'
  if (/natural|xiaoxiao|yunxi|xiaoyi|yunyang/i.test(nameLower)) {
    quality = 'natural'
  }

  // Build description
  const genderLabel = gender === 'female' ? '女声' : gender === 'male' ? '男声' : ''
  const qualityLabel = quality === 'natural' ? '自然音色' : '标准音色'
  const langLabel = lang.startsWith('zh') ? '中文' : lang

  const parts = [langLabel, genderLabel, qualityLabel].filter(Boolean)
  const description = parts.length >= 2
    ? `${parts[0]} · ${parts.slice(1).join(' · ')}` + (quality === 'natural' ? ' — 推荐' : '')
    : parts.join(' · ')

  return { name: v.name, lang: v.lang, gender, quality, description }
}

export const useVoiceStore = create<VoiceState>((set, get) => ({
  voices: [],
  loaded: false,

  loadVoices: () => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return

    const synth = window.speechSynthesis

    const populate = () => {
      const all = synth.getVoices()
      const zhVoices = all
        .filter((v) => v.lang.startsWith('zh'))
        .map(classifyVoice)

      // Sort: natural first, then female, then standard
      zhVoices.sort((a, b) => {
        if (a.quality !== b.quality) return a.quality === 'natural' ? -1 : 1
        if (a.gender !== b.gender) return a.gender === 'female' ? -1 : 1
        return a.name.localeCompare(b.name)
      })

      // Also include non-Chinese voices at the end for completeness
      const otherVoices = all
        .filter((v) => !v.lang.startsWith('zh'))
        .map(classifyVoice)
        .sort((a, b) => a.name.localeCompare(b.name))

      set({ voices: [...zhVoices, ...otherVoices], loaded: true })
    }

    // Voices may load asynchronously
    if (synth.getVoices().length > 0) {
      populate()
    } else {
      synth.addEventListener('voiceschanged', populate, { once: true })
    }
  },
}))
