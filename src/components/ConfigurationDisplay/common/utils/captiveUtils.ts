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

export type CaptiveDeviceType = 'ap' | 'switch' | 'olg';

export const resolveCaptiveDeviceType = (deviceType?: string): CaptiveDeviceType => {
  const normalized = deviceType?.toLowerCase();
  if (normalized === 'switch' || normalized === 'ols') return 'switch';
  if (normalized === 'olg') return 'olg';
  return 'ap';
};

export const getDefaultCaptiveAcctPort = (
  authMode?: unknown,
  deviceType: CaptiveDeviceType = 'ap',
): number => {
  if (deviceType === 'switch' || deviceType === 'olg') {
    return 1812;
  }
  return authMode === 'uam' ? 1812 : 1813;
};

const ACCT_KEYS = ['acct-server', 'acct-secret', 'acct-port', 'acct-interval'] as const;

export const normalizeCaptiveForSave = (
  captive: Record<string, unknown> | undefined,
  deviceType: CaptiveDeviceType = 'ap',
): Record<string, unknown> | undefined => {
  if (!captive || typeof captive !== 'object') return captive;

  const next: Record<string, unknown> = { ...captive };
  const supportsAccounting = next['auth-mode'] === 'radius' || next['auth-mode'] === 'uam';
  const hasAcctServer =
    typeof next['acct-server'] === 'string' && next['acct-server'].trim().length > 0;

  if (supportsAccounting && hasAcctServer) {
    const port = next['acct-port'];
    const defaultPort = getDefaultCaptiveAcctPort(next['auth-mode'], deviceType);
    next['acct-port'] = port === undefined || port === null || port === '' ? defaultPort : port;
  } else {
    for (const key of ACCT_KEYS) delete next[key];
  }

  return next;
};

export const normalizeDeviceConfigCaptive = (
  config: Record<string, unknown>,
  deviceType: CaptiveDeviceType = 'ap',
): Record<string, unknown> => {
  if (!config || typeof config !== 'object') return config;

  const next: Record<string, unknown> = { ...config };

  const services = next.services as Record<string, unknown> | undefined;
  if (services && typeof services === 'object' && 'captive' in services && services.captive !== undefined) {
    next.services = {
      ...services,
      captive: normalizeCaptiveForSave(services.captive as Record<string, unknown>, deviceType),
    };
  }

  const interfaces = next.interfaces as Record<string, unknown>[] | undefined;
  if (Array.isArray(interfaces)) {
    next.interfaces = interfaces.map((iface) => {
      if (!iface || typeof iface !== 'object' || !Array.isArray(iface.ssids)) return iface;
      return {
        ...iface,
        ssids: (iface.ssids as Record<string, unknown>[]).map((ssid) => {
          if (!ssid || typeof ssid !== 'object' || !('captive' in ssid) || ssid.captive === undefined) {
            return ssid;
          }
          return {
            ...ssid,
            captive: normalizeCaptiveForSave(ssid.captive as Record<string, unknown>, deviceType),
          };
        }),
      };
    });
  }

  return next;
};
