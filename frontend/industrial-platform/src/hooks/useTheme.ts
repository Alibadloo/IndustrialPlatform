import { useEffect } from 'react';
import { useAppSelector } from './useAppDispatch';
import type { ThemeId, AccentId } from '../store/settingsSlice';

const themes: Record<ThemeId, Record<string, string>> = {
  // ── Dark ───────────────────────────────────────────────────────────────────
  'dark-industrial': { '--c-dark': '15 17 23',  '--c-panel': '22 27 39',  '--c-card': '30 37 53',  '--c-border': '42 51 71'  },
  'dark-carbon':     { '--c-dark': '5 5 5',      '--c-panel': '13 13 13',  '--c-card': '22 22 22',  '--c-border': '37 37 37'  },
  'night-blue':      { '--c-dark': '3 7 18',     '--c-panel': '10 20 40',  '--c-card': '15 28 56',  '--c-border': '27 46 82'  },
  'dark-emerald':    { '--c-dark': '3 13 8',     '--c-panel': '7 24 15',   '--c-card': '12 36 22',  '--c-border': '20 60 35'  },
  'slate-pro':       { '--c-dark': '8 10 15',    '--c-panel': '14 17 25',  '--c-card': '21 26 37',  '--c-border': '34 41 58'  },
  'dark-violet':     { '--c-dark': '8 5 18',     '--c-panel': '14 10 32',  '--c-card': '21 15 46',  '--c-border': '38 27 72'  },
  'dark-amber':      { '--c-dark': '15 10 3',    '--c-panel': '26 18 5',   '--c-card': '38 26 8',   '--c-border': '65 44 15'  },
  // ── Light ──────────────────────────────────────────────────────────────────
  'light-clean':     { '--c-dark': '248 250 252', '--c-panel': '255 255 255', '--c-card': '241 245 249', '--c-border': '226 232 240' },
  'light-warm':      { '--c-dark': '250 247 242', '--c-panel': '255 253 249', '--c-card': '244 239 232', '--c-border': '215 207 196' },
};

const accents: Record<AccentId, string> = {
  blue:    '59 130 246',
  indigo:  '99 102 241',
  purple:  '168 85 247',
  emerald: '16 185 129',
  orange:  '249 115 22',
  rose:    '244 63 94',
  cyan:    '6 182 212',
};

const LIGHT_THEMES: ThemeId[] = ['light-clean', 'light-warm'];

export function useTheme() {
  const { theme, accent, fontSize } = useAppSelector(s => s.settings);

  useEffect(() => {
    const root = document.documentElement;
    const vars = themes[theme] ?? themes['dark-industrial'];
    Object.entries(vars).forEach(([k, v]) => root.style.setProperty(k, v));
    root.style.setProperty('--c-accent', accents[accent] ?? accents.blue);
    document.body.style.fontSize = fontSize === 'sm' ? '13px' : fontSize === 'lg' ? '16px' : '14px';

    if (LIGHT_THEMES.includes(theme)) {
      document.body.classList.add('light-mode');
      document.body.style.background = `rgb(${vars['--c-dark']})`;
      document.body.style.color = '#0f172a';
    } else {
      document.body.classList.remove('light-mode');
      document.body.style.background = '';
      document.body.style.color = '';
    }
  }, [theme, accent, fontSize]);
}
