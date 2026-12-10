import React, { useMemo } from 'react';
import { InfoIcon } from '@chakra-ui/icons';
import { Tooltip } from '@chakra-ui/react';
import { useAuth } from 'contexts/AuthProvider';

type SchemaDefinition = {
  properties?: { [key: string]: { description?: string } };
  allOf?: Array<{ properties?: { [key: string]: { description?: string } } }>;
};

const findDefinition = (
  definitionKey?: string,
  CONFIGURATION_DESCRIPTIONS?: {
    [key: string]: SchemaDefinition;
  },
) => {
  if (!definitionKey || !CONFIGURATION_DESCRIPTIONS) return null;
  const split = definitionKey.split('.');
  const { length } = split;
  if (length < 2) return null;
  const sectionKey = split.slice(0, length - 1).join('.');
  const propertyKey = split[length - 1] ?? '';
  const section = CONFIGURATION_DESCRIPTIONS[sectionKey];
  if (!section) return null;

  const directDescription = section.properties?.[propertyKey]?.description;
  if (directDescription) return directDescription;

  if (Array.isArray(section.allOf)) {
    for (const subSchema of section.allOf) {
      const nestedDescription = subSchema?.properties?.[propertyKey]?.description;
      if (nestedDescription) return nestedDescription;
    }
  }

  return null;
};

export interface ConfigurationFieldExplanationProps {
  definitionKey?: string;
}
const _ConfigurationFieldExplanation: React.FC<ConfigurationFieldExplanationProps> = ({ definitionKey }) => {
  const { configurationDescriptions } = useAuth();
  const definition = useMemo(
    () =>
      findDefinition(
        definitionKey,
        configurationDescriptions as {
          [key: string]: SchemaDefinition;
        },
      ),
    [definitionKey, configurationDescriptions],
  );
  if (!definition) return null;

  return (
    <Tooltip hasArrow label={definition}>
      <InfoIcon ml={2} mb="2px" />
    </Tooltip>
  );
};

export const ConfigurationFieldExplanation = React.memo(_ConfigurationFieldExplanation);
