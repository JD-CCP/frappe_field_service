import { useState, useEffect } from 'react'
import { X, Save, RefreshCw, Check, Volume2, VolumeX, Monitor, Bell } from 'lucide-react'
import type { Settings } from '../../types'
import { cn } from '../../lib/utils'

interface SettingsPanelProps {
  onClose: () => void
}

export function SettingsPanel({ onClose }: SettingsPanelProps) {
  const [settings, setSettings] = useState<Settings | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [ollamaStatus, setOllamaStatus] = useState<'checking' | 'online' | 'offline'>('checking')

  useEffect(() => {
    loadSettings()
    checkOllamaStatus()
  }, [])

  const loadSettings = async () => {
    try {
      const data = await window.api.settings.get()
      setSettings(data)
    } catch (err) {
      console.error('Failed to load settings:', err)
    } finally {
      setLoading(false)
    }
  }

  const checkOllamaStatus = async () => {
    setOllamaStatus('checking')
    try {
      const response = await fetch('http://localhost:11434/api/tags')
      if (response.ok) {
        setOllamaStatus('online')
      } else {
        setOllamaStatus('offline')
      }
    } catch {
      setOllamaStatus('offline')
    }
  }

  const handleSave = async () => {
    if (!settings) return

    setSaving(true)
    try {
      await window.api.settings.update(settings)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      console.error('Failed to save settings:', err)
    } finally {
      setSaving(false)
    }
  }

  const updateSetting = <K extends keyof Settings>(key: K, value: Settings[K]) => {
    if (!settings) return
    setSettings({ ...settings, [key]: value })
  }

  if (loading || !settings) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-slate-800 rounded-xl p-8">
          <RefreshCw className="w-6 h-6 animate-spin text-blue-400" />
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-slate-800 rounded-xl w-full max-w-lg shadow-2xl border border-slate-700 max-h-[90vh] overflow-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-700 sticky top-0 bg-slate-800">
          <h2 className="text-lg font-semibold">Settings</h2>
          <button
            onClick={onClose}
            className="p-1 hover:bg-slate-700 rounded"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-4 space-y-6">
          {/* General */}
          <section>
            <h3 className="text-sm font-semibold text-slate-400 uppercase mb-3">General</h3>

            <div className="space-y-4">
              {/* Auto Start */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Monitor className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="font-medium">Start with Windows</p>
                    <p className="text-sm text-slate-400">Launch Fisk when you log in</p>
                  </div>
                </div>
                <button
                  onClick={() => updateSetting('autoStart', !settings.autoStart)}
                  className={cn(
                    'w-12 h-6 rounded-full transition-colors relative',
                    settings.autoStart ? 'bg-blue-600' : 'bg-slate-600'
                  )}
                >
                  <span
                    className={cn(
                      'absolute top-1 w-4 h-4 rounded-full bg-white transition-transform',
                      settings.autoStart ? 'translate-x-7' : 'translate-x-1'
                    )}
                  />
                </button>
              </div>

              {/* Default View */}
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-5 h-5" />
                  <p className="font-medium">Default View</p>
                </div>
                <div className="flex gap-2 ml-8">
                  {(['daily', 'kanban', 'list'] as const).map((view) => (
                    <button
                      key={view}
                      onClick={() => updateSetting('defaultView', view)}
                      className={cn(
                        'px-4 py-2 rounded-lg text-sm capitalize transition-colors',
                        settings.defaultView === view
                          ? 'bg-blue-600 text-white'
                          : 'bg-slate-700 hover:bg-slate-600'
                      )}
                    >
                      {view}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Notifications */}
          <section>
            <h3 className="text-sm font-semibold text-slate-400 uppercase mb-3">Notifications</h3>

            <div className="space-y-4">
              {/* Sound Enabled */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {settings.soundEnabled ? (
                    <Volume2 className="w-5 h-5 text-slate-400" />
                  ) : (
                    <VolumeX className="w-5 h-5 text-slate-400" />
                  )}
                  <div>
                    <p className="font-medium">Notification Sounds</p>
                    <p className="text-sm text-slate-400">Play sounds for urgent reminders</p>
                  </div>
                </div>
                <button
                  onClick={() => updateSetting('soundEnabled', !settings.soundEnabled)}
                  className={cn(
                    'w-12 h-6 rounded-full transition-colors relative',
                    settings.soundEnabled ? 'bg-blue-600' : 'bg-slate-600'
                  )}
                >
                  <span
                    className={cn(
                      'absolute top-1 w-4 h-4 rounded-full bg-white transition-transform',
                      settings.soundEnabled ? 'translate-x-7' : 'translate-x-1'
                    )}
                  />
                </button>
              </div>

              {/* Frequency Multiplier */}
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <Bell className="w-5 h-5 text-slate-400" />
                  <div>
                    <p className="font-medium">Reminder Frequency</p>
                    <p className="text-sm text-slate-400">Adjust how often you get nudged</p>
                  </div>
                </div>
                <div className="ml-8">
                  <input
                    type="range"
                    min="0.5"
                    max="2"
                    step="0.25"
                    value={settings.notificationFrequencyMultiplier}
                    onChange={(e) => updateSetting('notificationFrequencyMultiplier', parseFloat(e.target.value))}
                    className="w-full"
                  />
                  <div className="flex justify-between text-xs text-slate-400 mt-1">
                    <span>More frequent</span>
                    <span className="font-medium text-white">
                      {settings.notificationFrequencyMultiplier === 1
                        ? 'Default'
                        : settings.notificationFrequencyMultiplier < 1
                        ? `${Math.round((1 - settings.notificationFrequencyMultiplier) * 100)}% more`
                        : `${Math.round((settings.notificationFrequencyMultiplier - 1) * 100)}% less`}
                    </span>
                    <span>Less frequent</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* AI Settings */}
          <section>
            <h3 className="text-sm font-semibold text-slate-400 uppercase mb-3">AI Assistant (Ollama)</h3>

            <div className="space-y-4">
              {/* Ollama Status */}
              <div className="flex items-center justify-between p-3 bg-slate-700/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={cn(
                    'w-2 h-2 rounded-full',
                    ollamaStatus === 'online' && 'bg-green-400',
                    ollamaStatus === 'offline' && 'bg-red-400',
                    ollamaStatus === 'checking' && 'bg-yellow-400 animate-pulse'
                  )} />
                  <span className="text-sm">
                    Ollama: {ollamaStatus === 'checking' ? 'Checking...' : ollamaStatus}
                  </span>
                </div>
                <button
                  onClick={checkOllamaStatus}
                  className="text-sm text-blue-400 hover:text-blue-300"
                >
                  <RefreshCw className={cn('w-4 h-4', ollamaStatus === 'checking' && 'animate-spin')} />
                </button>
              </div>

              {/* Ollama URL */}
              <div>
                <label className="block text-sm font-medium mb-1">Ollama URL</label>
                <input
                  type="text"
                  value={settings.ollamaUrl}
                  onChange={(e) => updateSetting('ollamaUrl', e.target.value)}
                  placeholder="http://localhost:11434"
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg focus:outline-none focus:border-blue-500"
                />
              </div>

              {/* Model */}
              <div>
                <label className="block text-sm font-medium mb-1">AI Model</label>
                <input
                  type="text"
                  value={settings.ollamaModel}
                  onChange={(e) => updateSetting('ollamaModel', e.target.value)}
                  placeholder="mistral"
                  className="w-full px-3 py-2 bg-slate-700 border border-slate-600 rounded-lg focus:outline-none focus:border-blue-500"
                />
                <p className="text-xs text-slate-400 mt-1">
                  Recommended: mistral, llama3.2:3b, or phi3
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Footer */}
        <div className="flex justify-end gap-3 p-4 border-t border-slate-700 sticky bottom-0 bg-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-700 rounded-lg hover:bg-slate-600 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={saving}
            className={cn(
              'px-4 py-2 rounded-lg flex items-center gap-2 transition-colors',
              saved
                ? 'bg-green-600 text-white'
                : 'bg-blue-600 hover:bg-blue-500 text-white'
            )}
          >
            {saving ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : saved ? (
              <Check className="w-4 h-4" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            {saved ? 'Saved!' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  )
}
