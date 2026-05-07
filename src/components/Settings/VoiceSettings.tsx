import { useEffect } from 'react'
import { Volume2, Mic, ChevronDown } from 'lucide-react'
import { Card } from '../ui/Card'
import { Toggle } from '../ui/Toggle'
import { Slider } from '../ui/Slider'
import { useSettingsStore } from '../../stores/settingsStore'
import { useVoiceStore } from '../../stores/voiceStore'

export function VoiceSettings() {
  const voiceEnabled = useSettingsStore((s) => s.voiceEnabled)
  const toggleVoice = useSettingsStore((s) => s.toggleVoice)
  const selectedVoiceName = useSettingsStore((s) => s.selectedVoiceName)
  const setSelectedVoice = useSettingsStore((s) => s.setSelectedVoice)
  const voiceRate = useSettingsStore((s) => s.voiceRate)
  const setVoiceRate = useSettingsStore((s) => s.setVoiceRate)
  const voicePitch = useSettingsStore((s) => s.voicePitch)
  const setVoicePitch = useSettingsStore((s) => s.setVoicePitch)

  const { voices, loaded, loadVoices } = useVoiceStore()

  useEffect(() => {
    loadVoices()
  }, [loadVoices])

  const currentVoice = voices.find((v) => v.name === selectedVoiceName)

  return (
    <Card>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Mic size={15} className="text-primary-400" />
          <h3 className="text-sm font-semibold text-white">语音播报</h3>
        </div>
        <Toggle checked={voiceEnabled} onChange={toggleVoice} />
      </div>

      {voiceEnabled && (
        <div className="space-y-4">
          {/* Voice selector */}
          <div className="relative">
            <label className="text-xs text-white/50 mb-1.5 block">播报语音</label>
            <div className="relative">
              <select
                value={selectedVoiceName}
                onChange={(e) => setSelectedVoice(e.target.value)}
                className="w-full appearance-none bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 pr-10 text-sm text-white
                  focus:outline-none focus:border-primary-500/50 cursor-pointer hover:bg-white/10 transition-colors"
              >
                <option value="" className="bg-slate-900">自动选择（最佳中文语音）</option>
                {voices.map((v) => (
                  <option key={v.name} value={v.name} className="bg-slate-900">
                    {v.name}
                  </option>
                ))}
              </select>
              <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 pointer-events-none" />
            </div>
          </div>

          {/* Voice details */}
          {currentVoice && (
            <div className="p-3 rounded-xl bg-white/5 border border-white/5">
              <div className="flex flex-wrap gap-2">
                <span className={`text-[11px] px-2 py-0.5 rounded-lg font-medium ${
                  currentVoice.gender === 'female' ? 'bg-pink-500/15 text-pink-300' :
                  currentVoice.gender === 'male' ? 'bg-blue-500/15 text-blue-300' :
                  'bg-white/10 text-white/50'
                }`}>
                  {currentVoice.gender === 'female' ? '女声' : currentVoice.gender === 'male' ? '男声' : '未知'}
                </span>
                <span className={`text-[11px] px-2 py-0.5 rounded-lg font-medium ${
                  currentVoice.quality === 'natural' ? 'bg-emerald-500/15 text-emerald-300' : 'bg-white/10 text-white/50'
                }`}>
                  {currentVoice.quality === 'natural' ? '自然音色' : '标准音色'}
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded-lg bg-white/10 text-white/50 font-medium">
                  {currentVoice.lang}
                </span>
              </div>
              <p className="text-[11px] text-white/40 mt-2">{currentVoice.description}</p>
            </div>
          )}

          {/* Refresh button if voices not loaded yet */}
          {!loaded && (
            <div className="text-center">
              <button
                onClick={loadVoices}
                className="text-xs text-primary-400 hover:text-primary-300 transition-colors"
              >
                加载语音列表...
              </button>
            </div>
          )}

          {/* Rate */}
          <Slider
            label="语速"
            value={Math.round(voiceRate * 100)}
            onChange={(v) => setVoiceRate(v / 100)}
            min={60}
            max={150}
            step={5}
            suffix="%"
          />

          {/* Pitch */}
          <Slider
            label="音调"
            value={Math.round(voicePitch * 100)}
            onChange={(v) => setVoicePitch(v / 100)}
            min={50}
            max={200}
            step={5}
            suffix="%"
          />
        </div>
      )}
    </Card>
  )
}
