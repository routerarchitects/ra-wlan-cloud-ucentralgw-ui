import React from 'react';
import CaptiveForm from './Captive';
import { buildCaptiveConfigForAuthMode } from 'components/ConfigurationDisplay/common/utils/captiveUtils';
import { useFastField } from 'hooks/useFastField';

type Props = {
  editing: boolean;
  namePrefix: string;
};

const Captive = ({ editing, namePrefix }: Props) => {
  const { value, onChange } = useFastField({ name: namePrefix });
  const { onChange: onAcctPortChange } = useFastField({ name: `${namePrefix}.acct-port` });

  const handleAuthModeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange(buildCaptiveConfigForAuthMode(value as Record<string, unknown> | undefined, e.target.value));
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

  const handleAcctServerInput = React.useCallback(
    (e: React.FormEvent<HTMLDivElement>) => {
      if (!editing) return;
      const nextServer = (e.target as HTMLInputElement).value;
      if (nextServer?.trim().length > 0 && (acctPort === undefined || acctPort === null || acctPort === '')) {
        onAcctPortChange(1813);
      }
    },
    [editing, acctPort, onAcctPortChange],
  );

  return (
    <CaptiveForm
      isDisabled={!editing}
      namePrefix={namePrefix}
      authMode={mode}
      onAuthModeChange={handleAuthModeChange}
      isAcctServerRequired={hasAcctServer || hasAnyAcctParam}
      isAcctSecretRequired={hasAcctServer}
      onAcctServerInput={handleAcctServerInput}
    />
  );
};

export default React.memo(Captive);
