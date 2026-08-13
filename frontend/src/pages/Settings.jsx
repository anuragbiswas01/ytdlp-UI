import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { featureSettings } from '../config/navigation.js';
import { Card } from '../components/common/Card.jsx';
import { Button } from '../components/common/Button.jsx';
import { Badge } from '../components/common/Badge.jsx';
import { Sun, Moon, Save, Check } from 'lucide-react';

export function Settings() {
  const { apiFetch } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const [settings, setSettings] = useState({
    encrypt_filename: false,
    mask_extension: false,
    default_quality: 'best'
  });

  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  useEffect(() => {
    apiFetch('/auth/me')
      .then((res) => res.json())
      .then((data) => {
        if (data.settings) {
          setSettings({
            encrypt_filename: !!data.settings.encrypt_filename,
            mask_extension: !!data.settings.mask_extension,
            default_quality: data.settings.default_quality || 'best'
          });
        }
      })
      .catch((err) => console.error('Failed to load settings:', err));
  }, []);

  const handleToggle = (key) => {
    setSettings((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const handleQualityChange = (val) => {
    setSettings((prev) => ({
      ...prev,
      default_quality: val
    }));
  };

  const handleSave = async () => {
    setSaving(true);
    setSavedMsg('');

    try {
      const res = await apiFetch('/auth/settings', {
        method: 'PUT',
        body: JSON.stringify(settings)
      });
      if (res.ok) {
        setSavedMsg('Settings saved successfully!');
        setTimeout(() => setSavedMsg(''), 2500);
      }
    } catch (err) {
      alert('Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="flex flex-col gap-5 font-normal">
      {/* Theme Appearance Card */}
      <Card title="Appearance & Solid Theme" subtitle="Choose your preferred solid visual mode">
        <div className="flex items-center justify-between gap-4 font-normal">
          <div>
            <h4 className="text-sm font-normal text-[var(--text-primary)]">Interface Mode</h4>
            <p className="text-xs text-[var(--text-secondary)] font-normal mt-0.5">
              Current: <span className="font-normal">{theme === 'dark' ? 'Dark (Black & White)' : 'Light (White, Gray & Accent)'}</span>
            </p>
          </div>
          <Button variant="secondary" icon={theme === 'dark' ? Sun : Moon} onClick={toggleTheme}>
            Switch to {theme === 'dark' ? 'Light' : 'Dark'}
          </Button>
        </div>
      </Card>

      {/* Security & Feature Extensions Card */}
      <Card 
        title="Privacy & Storage Settings" 
        subtitle="Configurable parameters for filename encryption and masking"
      >
        <div className="flex flex-col divide-y divide-[var(--border-color)] font-normal">
          {featureSettings.map((feature) => {
            const Icon = feature.icon;

            if (feature.options) {
              return (
                <div key={feature.id} className="flex items-center justify-between gap-4 py-3 font-normal">
                  <div className="flex items-start gap-3 font-normal">
                    <div className="w-9 h-9 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] flex items-center justify-center text-[var(--brand-primary)] flex-shrink-0">
                      <Icon size={18} />
                    </div>
                    <div>
                      <h4 className="text-sm font-normal text-[var(--text-primary)]">{feature.title}</h4>
                      <p className="text-xs text-[var(--text-secondary)] font-normal mt-0.5">{feature.description}</p>
                    </div>
                  </div>
                  <select
                    className="px-3 py-2 rounded-lg bg-[var(--bg-surface)] color-[var(--text-primary)] border border-[var(--border-color)] text-xs font-normal outline-none"
                    value={settings.default_quality}
                    onChange={(e) => handleQualityChange(e.target.value)}
                  >
                    {feature.options.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              );
            }

            const isChecked = !!settings[feature.id];

            return (
              <div key={feature.id} className="flex items-center justify-between gap-4 py-3 font-normal">
                <div className="flex items-start gap-3 font-normal">
                  <div className="w-9 h-9 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-color)] flex items-center justify-center text-[var(--brand-primary)] flex-shrink-0">
                    <Icon size={18} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap font-normal">
                      <h4 className="text-sm font-normal text-[var(--text-primary)]">{feature.title}</h4>
                      <Badge size="sm">{feature.category}</Badge>
                    </div>
                    <p className="text-xs text-[var(--text-secondary)] font-normal mt-0.5">{feature.description}</p>
                  </div>
                </div>

                <label className="relative inline-block w-11 h-6 flex-shrink-0 cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={isChecked}
                    onChange={() => handleToggle(feature.id)}
                  />
                  <div className="w-11 h-6 bg-[var(--bg-surface-hover)] border border-[var(--border-color)] rounded-full peer peer-checked:bg-[var(--brand-primary)] peer-checked:border-[var(--brand-primary)] after:content-[''] after:absolute after:top-[3px] after:left-[3px] after:bg-[var(--text-muted)] peer-checked:after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:after:translate-x-5" />
                </label>
              </div>
            );
          })}
        </div>

        <div className="mt-5 pt-4 border-t border-[var(--border-color)] flex items-center justify-end gap-4 font-normal">
          {savedMsg && (
            <span className="text-xs font-normal text-[var(--status-success)] flex items-center gap-1.5">
              <Check size={16} /> {savedMsg}
            </span>
          )}
          <Button variant="primary" icon={Save} disabled={saving} onClick={handleSave}>
            {saving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </Card>
    </div>
  );
}
