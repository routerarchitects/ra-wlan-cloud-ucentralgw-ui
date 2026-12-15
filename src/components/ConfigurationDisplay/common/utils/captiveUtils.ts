const CREDENTIALS_ONLY_KEYS = ['credentials'] as const;
const RADIUS_SHARED_KEYS = [
  'auth-server',
  'auth-secret',
  'auth-port',
  'acct-server',
  'acct-secret',
  'acct-port',
  'acct-interval',
] as const;
const UAM_ONLY_KEYS = [
  'uam-server',
  'uam-secret',
  'uam-port',
  'nasid',
  'nasmac',
  'ssid',
  'mac-auth',
  'mac-format',
  'final-redirect-url',
] as const;

export const buildCaptiveConfigForAuthMode = (
  current: Record<string, unknown> | undefined,
  nextMode: string,
): Record<string, unknown> | undefined => {
  if (nextMode === 'none') return undefined;

  const next: Record<string, unknown> = {
    ...(current ?? {}),
    'auth-mode': nextMode,
    'idle-timeout': current?.['idle-timeout'] ?? 600,
    'session-timeout': current?.['session-timeout'] ?? 0,
  };

  if (nextMode !== 'credentials') {
    for (const key of CREDENTIALS_ONLY_KEYS) delete next[key];
  } else if (!Array.isArray(next.credentials)) {
    next.credentials = [];
  }

  if (nextMode !== 'radius' && nextMode !== 'uam') {
    for (const key of RADIUS_SHARED_KEYS) delete next[key];
  } else {
    next['auth-server'] = next['auth-server'] ?? '';
    next['auth-secret'] = next['auth-secret'] ?? '';
    next['auth-port'] = next['auth-port'] ?? 1812;
  }

  if (nextMode !== 'uam') {
    for (const key of UAM_ONLY_KEYS) delete next[key];
  } else {
    next['uam-server'] = next['uam-server'] ?? '';
    next['uam-port'] = next['uam-port'] ?? 3990;
    next.nasid = next.nasid ?? '';
    next['mac-auth'] = next['mac-auth'] ?? false;
    next['mac-format'] = next['mac-format'] ?? 'aabbccddeeff';
    next['final-redirect-url'] = next['final-redirect-url'] ?? 'default';
  }

  return next;
};
