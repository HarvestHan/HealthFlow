import { useState } from 'react'
import { Bell, Plus, Trash2, Edit3, X, Check } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { Card } from '../ui/Card'
import { Toggle } from '../ui/Toggle'
import { Slider } from '../ui/Slider'
import { Button } from '../ui/Button'
import { useReminderStore } from '../../stores/reminderStore'
import { useSettingsStore } from '../../stores/settingsStore'
import type { ReminderConfig } from '../../types'
import { REMINDER_META, DEFAULT_META } from '../../constants/reminders'

interface AddFormData {
  label: string
  intervalMinutes: number
  messages: string
  type: string
}

const emptyForm: AddFormData = {
  label: '',
  intervalMinutes: 30,
  messages: '',
  type: 'custom',
}

export function ReminderSettings() {
  const reminders = useReminderStore((s) => s.reminders)
  const enabled = useReminderStore((s) => s.enabled)
  const setEnabled = useReminderStore((s) => s.setEnabled)
  const toggleReminder = useReminderStore((s) => s.toggleReminder)
  const addReminder = useReminderStore((s) => s.addReminder)
  const deleteReminder = useReminderStore((s) => s.deleteReminder)
  const updateReminderInterval = useReminderStore((s) => s.updateReminderInterval)
  const updateReminderMessages = useReminderStore((s) => s.updateReminderMessages)
  const updateReminderLabel = useReminderStore((s) => s.updateReminderLabel)
  const reminderSettings = useSettingsStore((s) => s.reminderSettings)
  const updateReminderSettings = useSettingsStore((s) => s.updateReminderSettings)

  const [showAddForm, setShowAddForm] = useState(false)
  const [form, setForm] = useState<AddFormData>(emptyForm)
  const [editingMessages, setEditingMessages] = useState<string | null>(null)
  const [editText, setEditText] = useState('')

  function handleAdd() {
    const label = form.label.trim()
    const msgs = form.messages
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)

    if (!label || msgs.length === 0) return

    const id = `custom-${Date.now()}`
    const newReminder: ReminderConfig = {
      id,
      type: 'custom' as any,
      label,
      enabled: true,
      intervalMinutes: form.intervalMinutes,
      messages: msgs,
    }

    addReminder(newReminder)
    setForm(emptyForm)
    setShowAddForm(false)
  }

  function startEditMessages(id: string, messages: string[]) {
    setEditingMessages(id)
    setEditText(messages.join('\n'))
  }

  function saveMessages(id: string) {
    const msgs = editText
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean)
    if (msgs.length > 0) {
      updateReminderMessages(id, msgs)
    }
    setEditingMessages(null)
    setEditText('')
  }

  return (
    <div className="space-y-4">
      {/* Global toggle */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-semibold text-white">健康提醒</h3>
          <Toggle checked={enabled} onChange={setEnabled} />
        </div>

        <div className="space-y-3">
          <AnimatePresence>
            {reminders.map((reminder) => {
              const meta = REMINDER_META[reminder.type] || DEFAULT_META
              const { icon: Icon, color, bgColor, borderColor } = meta
              const isEditing = editingMessages === reminder.id
              const isBuiltin = ['water', 'standUp', 'eyeCare', 'pelvicFloor'].includes(reminder.id)

              return (
                <motion.div
                  key={reminder.id}
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95, height: 0 }}
                  className={`p-4 rounded-2xl bg-white/5 border border-white/5 border-l-2 ${borderColor} space-y-3`}
                >
                  {/* Header row */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-xl ${bgColor} flex items-center justify-center ${color}`}>
                        <Icon size={16} />
                      </div>
                      <div>
                        <div className="text-sm font-medium text-white">{reminder.label}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Toggle checked={reminder.enabled} onChange={() => toggleReminder(reminder.id)} />
                      <button
                        onClick={() => deleteReminder(reminder.id)}
                        className="w-7 h-7 rounded-lg hover:bg-red-500/15 flex items-center justify-center text-white/25 hover:text-red-400 transition-colors"
                        title="删除提醒"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  {reminder.enabled && (
                    <>
                      {/* Interval */}
                      <Slider
                        label="提醒间隔"
                        value={reminder.intervalMinutes}
                        onChange={(v) => updateReminderInterval(reminder.id, v)}
                        min={5}
                        max={180}
                        step={5}
                        suffix=" 分钟"
                      />

                      {/* Messages */}
                      {isEditing ? (
                        <div className="space-y-2">
                          <textarea
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            placeholder="每行一条提醒语..."
                            rows={4}
                            className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white/80 placeholder-white/20
                              focus:outline-none focus:border-primary-500/50 resize-none"
                          />
                          <div className="flex gap-2">
                            <button
                              onClick={() => saveMessages(reminder.id)}
                              className="flex items-center gap-1 px-3 py-1 rounded-lg bg-primary-600/30 text-primary-400 text-xs font-medium hover:bg-primary-600/50 transition-colors"
                            >
                              <Check size={12} /> 保存
                            </button>
                            <button
                              onClick={() => { setEditingMessages(null); setEditText('') }}
                              className="flex items-center gap-1 px-3 py-1 rounded-lg bg-white/5 text-white/40 text-xs hover:text-white/60 transition-colors"
                            >
                              <X size={12} /> 取消
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between">
                          <div className="flex flex-wrap gap-1.5">
                            {reminder.messages.slice(0, 3).map((msg, i) => (
                              <span key={i} className="text-[11px] px-2 py-0.5 rounded-lg bg-white/5 text-white/45">
                                {msg}
                              </span>
                            ))}
                            {reminder.messages.length > 3 && (
                              <span className="text-[11px] px-2 py-0.5 rounded-lg bg-white/5 text-white/30">
                                +{reminder.messages.length - 3}
                              </span>
                            )}
                          </div>
                          <button
                            onClick={() => startEditMessages(reminder.id, reminder.messages)}
                            className="w-7 h-7 rounded-lg hover:bg-white/10 flex items-center justify-center text-white/25 hover:text-white/60 transition-colors flex-shrink-0"
                            title="编辑提醒语"
                          >
                            <Edit3 size={12} />
                          </button>
                        </div>
                      )}
                    </>
                  )}
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>

        {/* Add new reminder */}
        {showAddForm ? (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-4 p-4 rounded-2xl bg-white/5 border border-dashed border-white/10 space-y-3"
          >
            <h4 className="text-sm font-medium text-white/70">新增提醒</h4>

            <input
              type="text"
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
              placeholder="提醒名称，如：饭后散步"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white placeholder-white/20
                focus:outline-none focus:border-primary-500/50"
            />

            <Slider
              label="提醒间隔"
              value={form.intervalMinutes}
              onChange={(v) => setForm({ ...form, intervalMinutes: v })}
              min={5}
              max={180}
              step={5}
              suffix=" 分钟"
            />

            <div>
              <label className="text-xs text-white/40 mb-1.5 block">提醒语（每行一条）</label>
              <textarea
                value={form.messages}
                onChange={(e) => setForm({ ...form, messages: e.target.value })}
                placeholder={"该起来活动了\n别坐太久\n走一走更健康"}
                rows={3}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white/80 placeholder-white/20
                  focus:outline-none focus:border-primary-500/50 resize-none"
              />
            </div>

            <div className="flex gap-2">
              <Button variant="primary" size="sm" onClick={handleAdd}>
                <Plus size={14} /> 添加
              </Button>
              <Button variant="ghost" size="sm" onClick={() => { setShowAddForm(false); setForm(emptyForm) }}>
                取消
              </Button>
            </div>
          </motion.div>
        ) : (
          <button
            onClick={() => setShowAddForm(true)}
            className="w-full mt-3 py-3 rounded-2xl border border-dashed border-white/10 text-white/30 hover:text-white/60 hover:border-white/20
              transition-all flex items-center justify-center gap-2 text-sm"
          >
            <Plus size={15} /> 新增提醒
          </button>
        )}
      </Card>

      {/* Do Not Disturb */}
      <Card>
        <h3 className="text-sm font-semibold text-white mb-4">勿扰时间</h3>
        <div className="flex items-center gap-3">
          <input
            type="time"
            value={reminderSettings.doNotDisturbStart}
            onChange={(e) =>
              updateReminderSettings({
                ...reminderSettings,
                doNotDisturbStart: e.target.value,
              })
            }
            className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-primary-500/50"
          />
          <span className="text-white/30 text-sm">至</span>
          <input
            type="time"
            value={reminderSettings.doNotDisturbEnd}
            onChange={(e) =>
              updateReminderSettings({
                ...reminderSettings,
                doNotDisturbEnd: e.target.value,
              })
            }
            className="bg-white/5 border border-white/10 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-primary-500/50"
          />
        </div>
        <p className="text-xs text-white/30 mt-2">在此时间段内不会发送任何提醒</p>
      </Card>
    </div>
  )
}
