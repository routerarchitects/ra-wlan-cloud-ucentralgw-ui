/* eslint-disable max-len */
import { isValidNumber, isValidPhoneNumber, parsePhoneNumber } from 'libphonenumber-js';

export const parseToInt = (val: string) => {
  try {
    const parsed = parseInt(val, 10);
    if (Number.isNaN(parsed)) return undefined;
    return parsed;
  } catch {
    return undefined;
  }
};

export const isNumber = (str: string) => {
  try {
    const num = Number(str);
    return !Number.isNaN(num);
  } catch {
    return false;
  }
};

export const testIpv4 = (ip?: string) => {
  const ipv4RegExp =
    /^(([0-9])|([1-9][0-9])|(1([0-9]{2}))|(2[0-4][0-9])|(25[0-5]))((\.(([0-9])|([1-9][0-9])|(1([0-9]{2}))|(2[0-4][0-9])|(25[0-5]))){3})(\/(([0-9])|([12][0-9])|(3[0-2])))?$/gi;
  if (ip) {
    return ipv4RegExp.test(ip);
  }

  return true;
};

export const testIpv6 = (ip?: string) => {
  const ipv6RegExp =
    /^s*((([0-9A-Fa-f]{1,4}:){7}([0-9A-Fa-f]{1,4}|:))|(([0-9A-Fa-f]{1,4}:){6}(:[0-9A-Fa-f]{1,4}|((25[0-5]|2[0-4]d|1dd|[1-9]?d)(.(25[0-5]|2[0-4]d|1dd|[1-9]?d)){3})|:))|(([0-9A-Fa-f]{1,4}:){5}(((:[0-9A-Fa-f]{1,4}){1,2})|:((25[0-5]|2[0-4]d|1dd|[1-9]?d)(.(25[0-5]|2[0-4]d|1dd|[1-9]?d)){3})|:))|(([0-9A-Fa-f]{1,4}:){4}(((:[0-9A-Fa-f]{1,4}){1,3})|((:[0-9A-Fa-f]{1,4})?:((25[0-5]|2[0-4]d|1dd|[1-9]?d)(.(25[0-5]|2[0-4]d|1dd|[1-9]?d)){3}))|:))|(([0-9A-Fa-f]{1,4}:){3}(((:[0-9A-Fa-f]{1,4}){1,4})|((:[0-9A-Fa-f]{1,4}){0,2}:((25[0-5]|2[0-4]d|1dd|[1-9]?d)(.(25[0-5]|2[0-4]d|1dd|[1-9]?d)){3}))|:))|(([0-9A-Fa-f]{1,4}:){2}(((:[0-9A-Fa-f]{1,4}){1,5})|((:[0-9A-Fa-f]{1,4}){0,3}:((25[0-5]|2[0-4]d|1dd|[1-9]?d)(.(25[0-5]|2[0-4]d|1dd|[1-9]?d)){3}))|:))|(([0-9A-Fa-f]{1,4}:){1}(((:[0-9A-Fa-f]{1,4}){1,6})|((:[0-9A-Fa-f]{1,4}){0,4}:((25[0-5]|2[0-4]d|1dd|[1-9]?d)(.(25[0-5]|2[0-4]d|1dd|[1-9]?d)){3}))|:))|(:(((:[0-9A-Fa-f]{1,4}){1,7})|((:[0-9A-Fa-f]{1,4}){0,5}:((25[0-5]|2[0-4]d|1dd|[1-9]?d)(.(25[0-5]|2[0-4]d|1dd|[1-9]?d)){3}))|:)))(%.+)?s*(\/([0-9]|[1-9][0-9]|1[0-1][0-9]|12[0-8]))?$/gi;
  if (ip) {
    return ipv6RegExp.test(ip);
  }

  return true;
};

export const testAlphanumWithDash = (str?: string) => {
  const alphanumWithDashRegExp = /^[a-zA-Z0-9-_]+$/;
  if (str !== undefined) {
    return str.length === 0 ? true : alphanumWithDashRegExp.test(str);
  }

  return true;
};

export const testFqdnHostname = (str?: string) => {
  const regex = /^(?!:\/\/)(?=.{1,255}$)((.{1,63}\.){1,127}(?![0-9]*$)[a-z0-9-]+\.?)$/;
  if (str !== undefined) {
    return str.length === 0 ? true : regex.test(str);
  }

  return false;
};

export const testLength = ({ val, min, max }: { val?: string; min: number; max: number }) => {
  if (val) {
    const { length } = val;
    if (min !== undefined && length < min) return false;
    if (max !== undefined && length > max) return false;
    return true;
  }

  return false;
};

export const testPemCertificate = (val?: string, nonStrict?: boolean) => {
  if (val) {
    if (nonStrict) {
      return val.includes('---BEGIN') && val.includes('---END');
    }
    return val.includes('---BEGIN CERTIFICATE---') && val.includes('---END CERTIFICATE---');
  }

  return false;
};

export const testPemPrivateKey = (val?: string, nonStrict?: boolean) => {
  if (val) {
    if (nonStrict) {
      return val.includes('---BEGIN') && val.includes('---END');
    }

    return val.includes('---BEGIN PRIVATE KEY---') && val.includes('---END PRIVATE KEY---');
  }

  return false;
};

export const testMac = (mac?: string) => {
  if (mac) {
    if (mac.length === 12) {
      if (mac.match('^[a-fA-F0-9]+$')) {
        return true;
      }
    }
  }
  return false;
};

export const testUcMac = (mac?: string) => {
  if (mac) {
    return mac.match('^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$') !== null;
  }
  return false;
};

export const testJson = (string: string) => {
  try {
    JSON.parse(string);
  } catch (e) {
    return false;
  }
  return true;
};

export const testInterfacesString = (str: string) => {
  let result = false;
  try {
    const res = JSON.parse(str);
    result = Object.keys(res)[0] === 'interfaces' && Array.isArray(res.interfaces);
  } catch (e) {
    result = false;
  }
  return result;
};

export const testRegex = (str?: string, regex?: string) => {
  if (str && regex) {
    return str.match(regex) !== null;
  }
  return true;
};

export const testPhoneNumberArray = (arr?: string[]) => {
  if (arr && arr.length > 0) {
    try {
      for (const phone of arr) {
        let testPhone = phone;
        if (phone.charAt(0) !== '+') testPhone = `+${testPhone}`;
        if (!isValidNumber(testPhone) || !isValidPhoneNumber(testPhone)) return false;
        const phoneNumber = parsePhoneNumber(testPhone);
        if (phoneNumber && !phoneNumber.isValid()) {
          return false;
        }
      }
    } catch {
      return false;
    }
  }

  return true;
};

const acceptedLeaseUnits = ['m', 'h', 'd'];
export const testLeaseTime = (str: string) => {
  let result = true;
  try {
    // @ts-ignore
    const arr: string[] = str.match(/\D+|\d+/g);
    if (arr && arr.length > 0 && arr.length <= 6 && arr.length % 2 === 0) {
      for (let i = 0; i < arr.length; i += 1) {
        if (i % 2 === 0) {
          const digit = arr[i] ?? '';
          if (digit.length === 0 || digit === '0') {
            result = false;
            break;
          }
        } else {
          const unit = arr[i] ?? '';
          if (!acceptedLeaseUnits.includes(unit)) {
            result = false;
            break;
          }
        }
      }
    } else result = false;
  } catch (e) {
    result = false;
  }
  return result;
};

export const getPortRange = (port?: string) => {
  if (!port) return undefined;

  const split = port.split('-');

  if (split.length === 2) {
    const first = parseToInt(split[0] ?? '');
    const second = parseToInt(split[1] ?? '');

    if (first !== undefined && second !== undefined) return second - first;
  }
  return undefined;
};

export const isValidPort = (port?: string) => {
  if (!port) return false;
  const num = parseToInt(port);
  return num !== undefined && num > 0 && num < 65535;
};

export const isValidPortRange = (v: string) => {
  if (isValidPort(v)) return true;
  const range = getPortRange(v);
  if (range !== undefined && range > 0) return true;
  return false;
};

export const isValidPortRanges = (first: string, second: string) => {
  const isFirstInt = isNumber(first);
  const isSecondInt = isNumber(second);
  if (first === second) return false;

  if (isFirstInt && isSecondInt) {
    const firstNum = parseToInt(first);
    const secondNum = parseToInt(second);
    return firstNum !== secondNum;
  }
  if (isFirstInt !== isSecondInt) return false;

  const firstRange = getPortRange(first);
  const secondRange = getPortRange(second);

  if (firstRange && secondRange) return firstRange === secondRange;

  return false;
};
export type TestSelectPortsProps = { ports: string[]; vlan?: number }[];

export const testSelectPorts = (obj: TestSelectPortsProps) => {
  const pairs = [];
  for (const { ports, vlan } of obj) {
    for (const port of ports) {
      if (port === 'WAN*') {
        pairs.push({ port: 'WAN1', vlan });
        pairs.push({ port: 'WAN2', vlan });
        pairs.push({ port: 'WAN3', vlan });
        pairs.push({ port: 'WAN4', vlan });
      } else if (port === 'LAN*') {
        pairs.push({ port: 'LAN1', vlan });
        pairs.push({ port: 'LAN2', vlan });
        pairs.push({ port: 'LAN3', vlan });
        pairs.push({ port: 'LAN4', vlan });
        pairs.push({ port: 'LAN5', vlan });
        pairs.push({ port: 'LAN6', vlan });
        pairs.push({ port: 'LAN7', vlan });
        pairs.push({ port: 'LAN8', vlan });
        pairs.push({ port: 'LAN9', vlan });
        pairs.push({ port: 'LAN10', vlan });
        pairs.push({ port: 'LAN11', vlan });
        pairs.push({ port: 'LAN12', vlan });
      } else pairs.push({ port, vlan });
    }
  }
  for (let i = 0; i < pairs.length; i += 1) {
    for (let y = i + 1; y < pairs.length; y += 1) {
      if (i !== y && pairs[i]?.port === pairs[y]?.port && pairs[i]?.vlan === pairs[y]?.vlan) return false;
    }
  }

  return true;
};

export const testObjectName = (str?: string) => (str ? str.length <= 30 : false);

export const isValidEmailAddress = (email: string) =>
  email.match(
    /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|.(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/,
  ) !== null;

export const testStaticIpv4ClassD = (str?: unknown): boolean => {
  if (typeof str !== 'string') return false;
  if (!str) return true;
  const firstOctet = str.split('.')[0];
  if (firstOctet) {
    try {
      const firstOctetNumber = Number(firstOctet);
      if (firstOctetNumber >= 1 && (firstOctetNumber <= 223 || firstOctetNumber > 239)) return true;
    } catch {
      return false;
    }
  }
  return false;
};

export const testStaticIpv4ClassE = (str?: unknown): boolean => {
  if (typeof str !== 'string') return false;
  if (!str) return true;
  const firstOctet = str.split('.')[0];
  if (firstOctet) {
    try {
      const firstOctetNumber = Number(firstOctet);
      if (firstOctetNumber >= 1 && firstOctetNumber <= 223 && firstOctetNumber <= 239) return true;
    } catch {
      return false;
    }
  }
  return false;
};

const STRICT_IPV4_RE = /^((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)$/;
const STRICT_IPV4_CIDR_RE =
  /^((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\/(3[0-2]|[12]?\d))?$/;
const HOSTNAME_LABEL_RE = /^[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?$/;

const isStrictIpv4 = (ip: string, allowCidr = false): boolean =>
  (allowCidr ? STRICT_IPV4_CIDR_RE : STRICT_IPV4_RE).test(ip);

const isStrictIpv6 = (ip: string, allowCidr = false): boolean => {
  if (!ip || /\s/.test(ip)) return false;
  let addr = ip;
  if (ip.includes('/')) {
    if (!allowCidr) return false;
    const parts = ip.split('/');
    if (parts.length !== 2 || !/^\d{1,3}$/.test(parts[1] ?? '')) return false;
    const prefix = Number(parts[1]);
    if (prefix < 0 || prefix > 128) return false;
    addr = parts[0] ?? '';
  }
  if (!addr || /[[\]?#]/.test(addr) || !addr.includes(':')) return false;
  try {
    // Use WHATWG URL parser for strict RFC IPv6 literal validation.
    const parsed = new URL(`http://[${addr}]`);
    return (
      parsed.hostname.startsWith('[') &&
      parsed.hostname.endsWith(']') &&
      !parsed.search &&
      !parsed.hash
    );
  } catch {
    return false;
  }
};

const isStrictHostname = (host: string): boolean => {
  if (!host || /\s/.test(host)) return false;
  const trimmed = host.endsWith('.') ? host.slice(0, -1) : host;
  if (!trimmed || trimmed.length > 253) return false;
  const labels = trimmed.split('.');
  if (labels.length < 2) return false;
  if (!labels.every((label) => HOSTNAME_LABEL_RE.test(label))) return false;
  const tld = labels[labels.length - 1] ?? '';
  return !/^\d+$/.test(tld);
};

export const testCaptiveUamUrl = (value?: string): boolean => {
  if (!value) return true;
  if (/\s/.test(value) || !/^https?:\/\//i.test(value)) return false;
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return false;
    if (parsed.username || parsed.password || !parsed.hostname) return false;
    if (parsed.port) {
      const port = Number(parsed.port);
      if (!Number.isInteger(port) || port < 1 || port > 65535) return false;
    }
    const { hostname } = parsed;
    if (hostname.startsWith('[') && hostname.endsWith(']')) {
      return isStrictIpv6(hostname.slice(1, -1), false);
    }
    if (/^\d+(?:\.\d+)*$/.test(hostname)) {
      return isStrictIpv4(hostname, false);
    }
    return isStrictHostname(hostname);
  } catch {
    return false;
  }
};

export const testCaptiveRadiusHost = (value?: string): boolean => {
  if (!value) return true;
  if (/\s|[/?#]/.test(value)) return false;
  return isStrictIpv4(value, false) || isStrictIpv6(value, false) || isStrictHostname(value);
};

export const testCaptiveWalledGardenFqdn = (value?: string): boolean => {
  if (!value) return true;
  if (/\s/.test(value)) return false;
  const candidate = value.startsWith('*.') ? value.slice(2) : value;
  if (candidate.includes('*')) return false;
  return isStrictHostname(candidate);
};

export const testCaptiveWalledGardenIp = (value?: string): boolean => {
  if (!value) return true;
  if (/\s/.test(value)) return false;
  return isStrictIpv4(value, true) || isStrictIpv6(value, true);
};
