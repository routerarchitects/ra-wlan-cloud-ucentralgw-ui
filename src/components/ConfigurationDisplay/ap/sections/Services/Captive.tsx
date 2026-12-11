import React from 'react';
import { Box, GridItem, Heading } from '@chakra-ui/react';
import PropTypes from 'prop-types';
import CaptivePortal from '../Interfaces/SingleInterface/SsidList/Captive';
import { Card } from 'components/Containers/Card';
import { CardBody } from 'components/Containers/Card/CardBody';
import { CardHeader } from 'components/Containers/Card/CardHeader';

const propTypes = {
  editing: PropTypes.bool.isRequired,
};

const Captive = ({ editing }) => (
  <GridItem gridColumn="1 / -1">
    <Card variant="widget" mb={4}>
      <CardHeader>
        <Heading size="md" borderBottom="1px solid">
          Captive
        </Heading>
      </CardHeader>
      <CardBody>
        <Box w="100%" minW={0}>
          <CaptivePortal editing={editing} namePrefix="configuration.captive" />
        </Box>
      </CardBody>
    </Card>
  </GridItem>
);

Captive.propTypes = propTypes;
export default React.memo(Captive);
