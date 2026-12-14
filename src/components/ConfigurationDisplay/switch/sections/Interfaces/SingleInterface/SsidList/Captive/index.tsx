import React from 'react';
import CaptiveForm from './Captive';
import { useFastField } from 'hooks/useFastField';

type Props = {
  editing: boolean;
  namePrefix: string;
};

const Captive = ({ editing, namePrefix }: Props) => {
  const { value, onChange } = useFastField({ name: namePrefix });

  const handleAuthModeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (e.target.value === 'radius') {
      onChange({
        'idle-timeout': 600,
        'session-timeout': 0,
        'auth-mode': 'radius',
        'auth-server': '',
        'auth-secret': '',
        'auth-port': 1812,
      });
    } else if (e.target.value === 'uam') {
      onChange({
        'idle-timeout': 600,
        'session-timeout': 0,
        'auth-mode': 'uam',
        'auth-server': '',
        'auth-secret': '',
        'auth-port': 1812,
        'mac-auth': false,
        'uam-port': 3990,
        'uam-server': '',
        nasid: '',
        'mac-format': 'aabbccddeeff',
        'final-redirect-url': 'default',
      });
    } else if (e.target.value === 'credentials') {
      onChange({
        'idle-timeout': 600,
        'session-timeout': 0,
        'auth-mode': 'credentials',
        credentials: [],
      });
    } else if (e.target.value === 'none') {
      onChange(undefined);
    } else {
      onChange({ 'idle-timeout': 600, 'session-timeout': 0, 'auth-mode': e.target.value });
    }
  };

  const mode = value?.['auth-mode'] as string | undefined;
  const acctServer = value?.['acct-server'];
  const acctSecret = value?.['acct-secret'];
  const acctPort = value?.['acct-port'];
  const acctInterval = value?.['acct-interval'];

  const hasAcctServer =
    typeof acctServer === 'string' ? acctServer.trim().length > 0 : Boolean(acctServer);
  const hasAnyAcctParam =
    (typeof acctSecret === 'string' ? acctSecret.trim().length > 0 : Boolean(acctSecret)) ||
    (acctPort !== undefined && acctPort !== null && acctPort !== '') ||
    (acctInterval !== undefined && acctInterval !== null && acctInterval !== '');

  const prevAcctServerRef = React.useRef<boolean>(false);
  const autoPopulatedAcctPortRef = React.useRef<boolean>(false);

  React.useEffect(() => {
    if (!value) {
      prevAcctServerRef.current = false;
      autoPopulatedAcctPortRef.current = false;
      return;
    }

    if (
      !prevAcctServerRef.current &&
      hasAcctServer &&
      (acctPort === undefined || acctPort === null || acctPort === '')
    ) {
      autoPopulatedAcctPortRef.current = true;
      onChange({ ...value, 'acct-port': 1813 });
    } else if (prevAcctServerRef.current && !hasAcctServer && autoPopulatedAcctPortRef.current && acctPort === 1813) {
      autoPopulatedAcctPortRef.current = false;
      const next = { ...value };
      delete next['acct-port'];
      onChange(next);
    } else if (acctPort !== 1813) {
      autoPopulatedAcctPortRef.current = false;
    }

    prevAcctServerRef.current = hasAcctServer;
  }, [hasAcctServer, acctPort, value, onChange]);

  const handleAcctPortBlur = React.useCallback(() => {
    if (value && hasAcctServer && (acctPort === undefined || acctPort === null || acctPort === '')) {
      autoPopulatedAcctPortRef.current = true;
      onChange({ ...value, 'acct-port': 1813 });
    }
  }, [value, hasAcctServer, acctPort, onChange]);

  return (
    <CaptiveForm
      isDisabled={!editing}
      namePrefix={namePrefix}
      authMode={mode}
      onAuthModeChange={handleAuthModeChange}
      isAcctServerRequired={hasAcctServer || hasAnyAcctParam}
      isAcctSecretRequired={hasAcctServer}
      onAcctPortBlur={handleAcctPortBlur}
    />
  );
};

export default React.memo(Captive);
