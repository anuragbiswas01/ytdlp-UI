// Central Navigation & Feature Flags Configuration
import { 
  Download, 
  List, 
  Settings as SettingsIcon, 
  User, 
  Shield, 
  FileCode, 
  Lock,
  Radio,
  Terminal
} from 'lucide-react';

export const mainNavItems = [
  {
    id: 'dashboard',
    label: 'Download',
    path: '/',
    icon: Download,
    showInSidebar: true,
    showInBottomNav: true
  },
  {
    id: 'downloads',
    label: 'Queue & History',
    path: '/downloads',
    icon: List,
    showInSidebar: true,
    showInBottomNav: true
  },
  {
    id: 'logs',
    label: 'Live Logs',
    path: '/logs',
    icon: Terminal,
    showInSidebar: true,
    showInBottomNav: true
  },
  {
    id: 'settings',
    label: 'Settings',
    path: '/settings',
    icon: SettingsIcon,
    showInSidebar: true,
    showInBottomNav: true
  },
  {
    id: 'account',
    label: 'Account',
    path: '/account',
    icon: User,
    showInSidebar: true,
    showInBottomNav: true
  }
];

// Feature Options Registry for Settings & Future Extensions
export const featureSettings = [
  {
    id: 'encrypt_filename',
    title: 'Filename Encryption',
    description: 'Encrypt saved filenames on server disk with randomized hashes for privacy.',
    icon: Lock,
    category: 'Privacy & Security',
    defaultValue: false
  },
  {
    id: 'mask_extension',
    title: 'Extension Masking',
    description: 'Mask downloaded media extensions to prevent file type auto-detection.',
    icon: FileCode,
    category: 'Privacy & Security',
    defaultValue: false
  },
  {
    id: 'default_quality',
    title: 'Default Quality Preset',
    description: 'Preferred format resolution for one-click downloads.',
    icon: Radio,
    category: 'General',
    options: [
      { label: 'Best Quality (Auto)', value: 'best' },
      { label: '1080p Full HD', value: '1080p' },
      { label: '720p HD', value: '720p' },
      { label: 'Audio MP3 Only', value: 'audio-mp3' }
    ],
    defaultValue: 'best'
  }
];
