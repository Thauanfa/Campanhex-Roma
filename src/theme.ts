export type ThemeMode = 'light' | 'dark';

export function resolveInitialTheme(
  savedTheme: string | null | undefined,
  defaultTheme: ThemeMode = 'dark',
): ThemeMode {
  if (savedTheme === 'dark' || savedTheme === 'light') {
    return savedTheme;
  }
  return defaultTheme;
}

export function getNextTheme(current: ThemeMode): ThemeMode {
  return current === 'dark' ? 'light' : 'dark';
}
