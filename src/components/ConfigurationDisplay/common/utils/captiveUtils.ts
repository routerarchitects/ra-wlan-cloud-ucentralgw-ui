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

const ACCT_KEYS = ['acct-server', 'acct-secret', 'acct-port', 'acct-interval'] as const;

const hasCaptiveValue = (val: unknown): boolean =>
  typeof val === 'string' ? val.trim().length > 0 : val !== undefined && val !== null;

const normalizeOptNumber = (val: unknown): number | undefined =>
  val === undefined || val === null || val === '' ? undefined : Number(val);

export const normalizeCaptiveForSave = (
  captive: Record<string, unknown> | undefined,
  initialCaptive?: Record<string, unknown>,
): Record<string, unknown> | undefined => {
  if (!captive || typeof captive !== 'object') return captive;

  const next: Record<string, unknown> = { ...captive };
  const authMode = next['auth-mode'];
  const supportsAccounting = authMode === 'radius' || authMode === 'uam';
  const hasAcctServer = hasCaptiveValue(next['acct-server']);

  if (!supportsAccounting || !hasAcctServer) {
    for (const key of ACCT_KEYS) delete next[key];
    return next;
  }

  const currentPort = normalizeOptNumber(next['acct-port']);
  if (currentPort !== undefined) {
    next['acct-port'] = currentPort;
    return next;
  }

  // Preserve legacy configurations with an omitted acct-port unless accounting settings changed.
  const initialSupportsAcct =
    initialCaptive?.['auth-mode'] === 'radius' || initialCaptive?.['auth-mode'] === 'uam';
  const initialHadAcct = initialSupportsAcct && hasCaptiveValue(initialCaptive?.['acct-server']);
  const initialOmittedPort = normalizeOptNumber(initialCaptive?.['acct-port']) === undefined;
  const accountingUnchanged =
    initialHadAcct &&
    initialOmittedPort &&
    next['acct-server'] === initialCaptive?.['acct-server'] &&
    next['acct-secret'] === initialCaptive?.['acct-secret'] &&
    normalizeOptNumber(next['acct-interval']) === normalizeOptNumber(initialCaptive?.['acct-interval']);

  if (accountingUnchanged) {
    delete next['acct-port'];
  } else {
    next['acct-port'] = 1813;
  }

  return next;
};

const getEntryIdentifier = (entry: Record<string, unknown>): string | undefined => {
  if (typeof entry.name === 'string' && entry.name.length > 0) return `name:${entry.name}`;
  if (typeof entry.id === 'string' && entry.id.length > 0) return `id:${entry.id}`;
  return undefined;
};

const findMatchingOriginalEntry = (
  list: Record<string, unknown>[] | undefined,
  item: Record<string, unknown>,
  idx: number,
): Record<string, unknown> | undefined => {
  if (!Array.isArray(list)) return undefined;
  const identifier = getEntryIdentifier(item);
  if (identifier !== undefined) {
    return list.find((entry) => entry && typeof entry === 'object' && getEntryIdentifier(entry) === identifier);
  }
  const candidate = list[idx];
  if (!candidate || typeof candidate !== 'object') return undefined;
  return getEntryIdentifier(candidate) === undefined ? candidate : undefined;
};

export const normalizeDeviceConfigCaptive = (
  config: Record<string, unknown>,
  initialConfig?: Record<string, unknown>,
): Record<string, unknown> => {
  if (!config || typeof config !== 'object') return config;

  const next: Record<string, unknown> = { ...config };

  const services = next.services as Record<string, unknown> | undefined;
  if (services && typeof services === 'object' && 'captive' in services && services.captive !== undefined) {
    const initialServices = initialConfig?.services as Record<string, unknown> | undefined;
    next.services = {
      ...services,
      captive: normalizeCaptiveForSave(
        services.captive as Record<string, unknown>,
        initialServices?.captive as Record<string, unknown> | undefined,
      ),
    };
  }

  const interfaces = next.interfaces as Record<string, unknown>[] | undefined;
  if (Array.isArray(interfaces)) {
    const initialInterfaces = initialConfig?.interfaces as Record<string, unknown>[] | undefined;
    next.interfaces = interfaces.map((iface, ifaceIdx) => {
      if (!iface || typeof iface !== 'object' || !Array.isArray(iface.ssids)) return iface;
      const initialIface = findMatchingOriginalEntry(initialInterfaces, iface, ifaceIdx);
      const initialSsids = initialIface?.ssids as Record<string, unknown>[] | undefined;
      return {
        ...iface,
        ssids: (iface.ssids as Record<string, unknown>[]).map((ssid, ssidIdx) => {
          if (!ssid || typeof ssid !== 'object' || !('captive' in ssid) || ssid.captive === undefined) {
            return ssid;
          }
          const initialSsid = findMatchingOriginalEntry(initialSsids, ssid, ssidIdx);
          return {
            ...ssid,
            captive: normalizeCaptiveForSave(
              ssid.captive as Record<string, unknown>,
              initialSsid?.captive as Record<string, unknown> | undefined,
            ),
          };
        }),
      };
    });
  }

  return next;
};
