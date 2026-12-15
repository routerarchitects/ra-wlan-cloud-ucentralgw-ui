import React from 'react';
import { Box, Divider, Heading, Select, SimpleGrid, Text, VStack } from '@chakra-ui/react';
import { useTranslation } from 'react-i18next';
import { object, string } from 'yup';
import { CreatableSelectField } from 'components/Form/Fields/CreatableSelectField';
import { NumberField } from 'components/Form/Fields/NumberField';
import { SelectField } from 'components/Form/Fields/SelectField';
import { StringField } from 'components/Form/Fields/StringField';
import { ToggleField } from 'components/Form/Fields/ToggleField';
import FileInputFieldModal from 'components/FormFields/FileInputFieldModal';
import ObjectArrayFieldModal from 'components/FormFields/ObjectArrayFieldModal';

const CREDENTIALS_SCHEMA = (t: (str: string) => string, useDefault = false) => {
  const shape = object().shape({
    username: string().required(t('form.required')).default(''),
    password: string().required(t('form.required')).default(''),
  });

  return useDefault ? shape : shape.nullable().default(undefined);
};

interface Props {
  isDisabled?: boolean;
  namePrefix: string;
  onAuthModeChange?: (e: React.ChangeEvent<HTMLSelectElement>) => void;
  authMode?: string;
  isAcctServerRequired?: boolean;
  isAcctSecretRequired?: boolean;
  onAcctServerInput?: (e: React.FormEvent<HTMLDivElement>) => void;
}

const CaptiveForm = ({
  isDisabled,
  namePrefix,
  onAuthModeChange,
  authMode,
  isAcctServerRequired,
  isAcctSecretRequired,
  onAcctServerInput,
}: Props) => {
  const fieldProps = (suffix: string, label: string, definitionPrefix = 'service.captive') => ({
    name: `${namePrefix}.${suffix}`,
    label,
    definitionKey: `${definitionPrefix}.${suffix}`,
    isDisabled,
  });
  const { t } = useTranslation();

  const credFields = React.useMemo(
    () => (
      <SimpleGrid minChildWidth="260px" gap={4}>
        <StringField name="username" label="Username" placeholder="Enter username" isRequired />
        <StringField name="password" label="Password" placeholder="Enter password" hideButton isRequired />
      </SimpleGrid>
    ),
    [],
  );
  const credCols = React.useMemo(
    () => [
      {
        id: 'username',
        Header: 'Username',
        Footer: '',
        accessor: 'username',
      },
      {
        id: 'password',
        Header: 'Password',
        Footer: '',
        accessor: 'password',
      },
    ],
    [],
  );

  return (
    <VStack align="stretch" spacing={5} w="100%">
      <Box>
        <Heading size="md" mt={2} mb={3}>
          Captive Portal
        </Heading>
        <Box display="flex" alignItems="center" flexWrap="wrap" gap={3}>
          <Text fontWeight="medium">Authentication Mode</Text>
          <Select w="max-content" value={authMode ?? 'none'} onChange={onAuthModeChange} isDisabled={isDisabled}>
            <option value="none">None</option>
            <option value="click-to-continue">Click to Continue</option>
            <option value="credentials">Local Credentials</option>
            <option value="radius">RADIUS Authentication</option>
            <option value="uam">External Captive Portal (UAM)</option>
          </Select>
        </Box>
      </Box>

      {authMode !== undefined && (
        <>
          {authMode === 'uam' && (
            <>
              <Divider />
              <Box>
                <Heading size="xs" textTransform="uppercase" color="gray.500" mb={3}>
                  UAM Server Configuration
                </Heading>
                <SimpleGrid minChildWidth="260px" spacing={4} w="100%">
                  <StringField
                    {...fieldProps('uam-server', 'UAM Server URL', 'service.captive.uam')}
                    placeholder="https://portal.example.com/login"
                    isRequired
                  />
                  <NumberField
                    {...fieldProps('uam-port', 'Local UAM Port', 'service.captive.uam')}
                    isRequired
                  />
                  <StringField
                    {...fieldProps('uam-secret', 'UAM Shared Secret', 'service.captive.uam')}
                    placeholder="Enter shared secret"
                    hideButton
                    emptyIsUndefined
                  />
                  <StringField
                    {...fieldProps('nasid', 'NAS Identifier', 'service.captive.uam')}
                    placeholder="e.g. nas01"
                    isRequired
                  />
                  <StringField
                    {...fieldProps('nasmac', 'NAS MAC Address', 'service.captive.uam')}
                    placeholder="e.g. AA:BB:CC:DD:EE:FF"
                    emptyIsUndefined
                  />
                  <StringField
                    {...fieldProps('ssid', 'SSID Override', 'service.captive.uam')}
                    placeholder="e.g. Guest-WiFi"
                    emptyIsUndefined
                  />
                  <SelectField
                    {...fieldProps('mac-format', 'MAC Address Format', 'service.captive.uam')}
                    options={[
                      { value: 'aabbccddeeff', label: 'aabbccddeeff' },
                      { value: 'aa-bb-cc-dd-ee-ff', label: 'aa-bb-cc-dd-ee-ff' },
                      { value: 'aa:bb:cc:dd:ee:ff', label: 'aa:bb:cc:dd:ee:ff' },
                      { value: 'AABBCCDDEEFF', label: 'AABBCCDDEEFF' },
                      { value: 'AA:BB:CC:DD:EE:FF', label: 'AA:BB:CC:DD:EE:FF' },
                      { value: 'AA-BB-CC-DD-EE-FF', label: 'AA-BB-CC-DD-EE-FF' },
                    ]}
                    isRequired
                  />
                  <SelectField
                    {...fieldProps('final-redirect-url', 'Post-login Redirect', 'service.captive.uam')}
                    options={[
                      { value: 'default', label: 'Default' },
                      { value: 'uam', label: 'UAM Server' },
                    ]}
                  />
                  <ToggleField
                    name={`${namePrefix}.mac-auth`}
                    label="MAC Authentication"
                    definitionKey="service.captive.uam.mac-auth"
                    isDisabled={isDisabled}
                  />
                </SimpleGrid>
              </Box>
            </>
          )}

          {authMode === 'credentials' && (
            <>
              <Divider />
              <Box>
                <Heading size="xs" textTransform="uppercase" color="gray.500" mb={3}>
                  Local Credentials
                </Heading>
                <SimpleGrid minChildWidth="260px" spacing={4} w="100%">
                  <ObjectArrayFieldModal
                    {...fieldProps('credentials', 'Local Credentials', 'service.captive.credentials')}
                    fields={credFields}
                    columns={credCols}
                    schema={CREDENTIALS_SCHEMA}
                    isDisabled={isDisabled}
                    isRequired
                  />
                </SimpleGrid>
              </Box>
            </>
          )}

          {(authMode === 'radius' || authMode === 'uam') && (
            <>
              <Divider />
              <Box>
                <Heading size="xs" textTransform="uppercase" color="gray.500" mb={3}>
                  RADIUS Authentication
                </Heading>
                <SimpleGrid minChildWidth="260px" spacing={4} w="100%">
                  <StringField
                    {...fieldProps('auth-server', 'Authentication Server', 'service.captive.radius')}
                    placeholder="e.g. radius.example.com"
                    isRequired
                  />
                  <NumberField
                    {...fieldProps('auth-port', 'Authentication Port', 'service.captive.radius')}
                    isRequired
                  />
                  <StringField
                    {...fieldProps('auth-secret', 'Authentication Shared Secret', 'service.captive.radius')}
                    placeholder="Enter shared secret"
                    isRequired
                    hideButton
                  />
                </SimpleGrid>
              </Box>

              <Divider />
              <Box>
                <Heading size="xs" textTransform="uppercase" color="gray.500" mb={3}>
                  RADIUS Accounting
                </Heading>
                <SimpleGrid minChildWidth="260px" spacing={4} w="100%">
                  <Box onInput={onAcctServerInput}>
                    <StringField
                      {...fieldProps('acct-server', 'Accounting Server', 'service.captive.radius')}
                      placeholder="e.g. radius.example.com"
                      isRequired={isAcctServerRequired}
                      emptyIsUndefined
                    />
                  </Box>
                  <NumberField
                    {...fieldProps('acct-port', 'Accounting Port', 'service.captive.radius')}
                    placeholder="Default: 1813"
                    emptyIsUndefined
                    acceptEmptyValue
                  />
                  <StringField
                    {...fieldProps('acct-secret', 'Accounting Shared Secret', 'service.captive.radius')}
                    placeholder="Enter shared secret"
                    isRequired={isAcctSecretRequired}
                    emptyIsUndefined
                    hideButton
                  />
                  <NumberField
                    {...fieldProps('acct-interval', 'Interim Accounting Interval (s)', 'service.captive.radius')}
                    placeholder="e.g. 600"
                    emptyIsUndefined
                    acceptEmptyValue
                  />
                </SimpleGrid>
              </Box>
            </>
          )}

          <Divider />
          <Box>
            <Heading size="xs" textTransform="uppercase" color="gray.500" mb={3}>
              Session Management
            </Heading>
            <SimpleGrid minChildWidth="260px" spacing={4} w="100%">
              <NumberField
                {...fieldProps('idle-timeout', 'Idle Timeout (s)')}
                emptyIsUndefined
                acceptEmptyValue
                w="120px"
              />
              <NumberField
                {...fieldProps('session-timeout', 'Session Timeout (s)')}
                placeholder="e.g. 3600"
                emptyIsUndefined
                acceptEmptyValue
                w="120px"
              />
            </SimpleGrid>
          </Box>

          <Divider />
          <Box>
            <Heading size="xs" textTransform="uppercase" color="gray.500" mb={3}>
              Walled Garden
            </Heading>
            <SimpleGrid minChildWidth="260px" spacing={4} w="100%">
              <CreatableSelectField
                {...fieldProps('walled-garden-fqdn', 'Allowed Domains')}
                placeholder="e.g. portal.example.com"
                emptyIsUndefined
              />
              <CreatableSelectField
                {...fieldProps('walled-garden-ipaddr', 'Allowed IP Addresses')}
                placeholder="e.g. 192.0.2.10"
                emptyIsUndefined
              />
            </SimpleGrid>
          </Box>

          <Divider />
          <Box>
            <Heading size="xs" textTransform="uppercase" color="gray.500" mb={3}>
              Advanced Settings
            </Heading>
            <SimpleGrid minChildWidth="260px" spacing={4} w="100%">
              <FileInputFieldModal
                {...fieldProps('web-root', 'Custom Web Root')}
                fileName={`${namePrefix}.web-root-filename`}
                explanation={t('form.captive_web_root_explanation')}
                test={() => true}
                acceptedFileTypes=".tar"
                isDisabled={isDisabled}
                canDelete
                wantBase64
              />
            </SimpleGrid>
          </Box>
        </>
      )}
    </VStack>
  );
};

export default React.memo(CaptiveForm);
