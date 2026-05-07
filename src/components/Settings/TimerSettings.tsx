import { Card } from '../ui/Card'
import { Slider } from '../ui/Slider'
import { Toggle } from '../ui/Toggle'
import { useSettingsStore } from '../../stores/settingsStore'
import { useTimerStore } from '../../stores/timerStore'

export function TimerSettings() {
  const timerSettings = useSettingsStore((s) => s.timerSettings)
  const updateTimerSettings = useSettingsStore((s) => s.updateTimerSettings)
  const autoStartBreaks = useSettingsStore((s) => s.autoStartBreaks)
  const toggleAutoStartBreaks = useSettingsStore((s) => s.toggleAutoStartBreaks)
  const soundEnabled = useSettingsStore((s) => s.soundEnabled)
  const toggleSound = useSettingsStore((s) => s.toggleSound)
  const soundVolume = useSettingsStore((s) => s.soundVolume)
  const setSoundVolume = useSettingsStore((s) => s.setSoundVolume)
  const applySettings = useTimerStore((s) => s.applySettings)

  return (
    <div className="space-y-4">
      <Card>
        <h3 className="text-sm font-semibold text-white mb-4">番茄钟时长</h3>
        <div className="space-y-4">
          <Slider
            label="工作时长"
            value={timerSettings.workDuration}
            onChange={(v) => {
              updateTimerSettings({ ...timerSettings, workDuration: v })
              applySettings(v, timerSettings.shortBreakDuration, timerSettings.longBreakDuration, timerSettings.sessionsPerRound)
            }}
            min={5}
            max={60}
            step={5}
            suffix=" 分钟"
          />
          <Slider
            label="短休息时长"
            value={timerSettings.shortBreakDuration}
            onChange={(v) => {
              updateTimerSettings({ ...timerSettings, shortBreakDuration: v })
              applySettings(timerSettings.workDuration, v, timerSettings.longBreakDuration, timerSettings.sessionsPerRound)
            }}
            min={1}
            max={15}
            suffix=" 分钟"
          />
          <Slider
            label="长休息时长"
            value={timerSettings.longBreakDuration}
            onChange={(v) => {
              updateTimerSettings({ ...timerSettings, longBreakDuration: v })
              applySettings(timerSettings.workDuration, timerSettings.shortBreakDuration, v, timerSettings.sessionsPerRound)
            }}
            min={10}
            max={45}
            step={5}
            suffix=" 分钟"
          />
          <Slider
            label="每轮番茄数"
            value={timerSettings.sessionsPerRound}
            onChange={(v) => {
              updateTimerSettings({ ...timerSettings, sessionsPerRound: v })
              applySettings(timerSettings.workDuration, timerSettings.shortBreakDuration, timerSettings.longBreakDuration, v)
            }}
            min={1}
            max={8}
            suffix=" 个"
          />
        </div>
      </Card>

      <Card>
        <h3 className="text-sm font-semibold text-white mb-4">偏好设置</h3>
        <div className="space-y-4">
          <Toggle checked={soundEnabled} onChange={toggleSound} label="声音提醒" />
          {soundEnabled && (
            <Slider
              label="音量"
              value={soundVolume}
              onChange={setSoundVolume}
              min={10}
              max={100}
              step={10}
              suffix="%"
            />
          )}
          <Toggle checked={autoStartBreaks} onChange={toggleAutoStartBreaks} label="自动开始休息" />
        </div>
      </Card>
    </div>
  )
}
