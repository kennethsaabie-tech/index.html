import {
  Camera,
  CloudSun,
  Compass,
  Image as ImageIcon,
  MessageCircle,
  Music,
  Phone,
  Settings,
} from 'lucide-react';
import type { AppId } from '../os/types';

interface AppIconProps {
  appId: AppId;
  size?: 'md' | 'sm';
}

const ICON_STYLES: Record<
  AppId,
  { bg: string; iconColor: string }
> = {
  phone: {
    bg: 'bg-gradient-to-br from-emerald-400 to-green-600',
    iconColor: 'text-white',
  },
  messages: {
    bg: 'bg-gradient-to-br from-sky-400 to-emerald-500',
    iconColor: 'text-white',
  },
  camera: {
    bg: 'bg-gradient-to-br from-slate-600 to-slate-800',
    iconColor: 'text-white',
  },
  weather: {
    bg: 'bg-gradient-to-br from-sky-400 to-blue-600',
    iconColor: 'text-white',
  },
  photos: {
    bg: 'bg-gradient-to-br from-rose-400 via-amber-300 to-sky-400',
    iconColor: 'text-slate-900',
  },
  music: {
    bg: 'bg-gradient-to-br from-rose-500 to-pink-600',
    iconColor: 'text-white',
  },
  settings: {
    bg: 'bg-gradient-to-br from-slate-500 to-slate-700',
    iconColor: 'text-white',
  },
  browser: {
    bg: 'bg-gradient-to-br from-blue-500 to-indigo-600',
    iconColor: 'text-white',
  },
};

export function AppIcon({ appId, size = 'md' }: AppIconProps) {
  const style = ICON_STYLES[appId];
  const dims = size === 'sm' ? 'w-13 h-13 rounded-[15px]' : 'w-[60px] h-[60px] rounded-[17px]';
  const iconSize = size === 'sm' ? 'w-6 h-6' : 'w-7 h-7';

  const renderGlyph = () => {
    switch (appId) {
      case 'phone':
        return <Phone className={iconSize} strokeWidth={2.1} />;
      case 'messages':
        return <MessageCircle className={iconSize} strokeWidth={2.1} />;
      case 'camera':
        return <Camera className={iconSize} strokeWidth={2.1} />;
      case 'weather':
        return <CloudSun className={iconSize} strokeWidth={2.1} />;
      case 'photos':
        return <ImageIcon className={iconSize} strokeWidth={2.1} />;
      case 'music':
        return <Music className={iconSize} strokeWidth={2.1} />;
      case 'settings':
        return <Settings className={iconSize} strokeWidth={2.1} />;
      case 'browser':
        return <Compass className={iconSize} strokeWidth={2.1} />;
    }
  };

  return (
    <div
      className={`${dims} ${style.bg} ${style.iconColor} flex items-center justify-center shadow-md shadow-black/15 ring-1 ring-white/25 transition-transform duration-150 group-hover:scale-105 group-active:scale-90`}
      aria-hidden="true"
    >
      {renderGlyph()}
    </div>
  );
}
