import { memo } from 'react';
import { Card, Heading, Paragraph } from '@digdir/designsystemet-react';
import styles from './loeysing-test.module.css';


interface LoeysingTestRightColumnProps {
  helptext?: string | undefined;
}

const LoeysingRightLeftColumn = ({
  helptext,
}: LoeysingTestRightColumnProps) => {
  return (
      <Card>
        <Card.Block className={styles.helptextHeading}>
          <Heading level={3} data-size="md">
            Hjelpetekst
          </Heading>
          </Card.Block>
        <Card.Block>
          <Paragraph>{helptext}</Paragraph>
        </Card.Block>
      </Card>
  );
};

export default memo(LoeysingRightLeftColumn);