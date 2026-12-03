import { memo, useMemo } from 'react';
import { Card, Heading, Paragraph } from '@digdir/designsystemet-react';
import styles from './loeysing-test.module.css';
import DOMPurify from 'dompurify';


interface LoeysingTestRightColumnProps {
  helptext?: string | undefined;
}

const LoeysingRightLeftColumn = ({
  helptext,
}: LoeysingTestRightColumnProps) => {


  const cleanHTML = useMemo(
    () =>
      DOMPurify.sanitize(helptext ?? '', {
        USE_PROFILES: { html: true },
      }),
    [helptext]
  );
  return (
    <Card>
      <Card.Block className={styles.helptextHeading}>
        <Heading level={3} data-size="md">
          Hjelpetekst
        </Heading>
      </Card.Block>
      <Card.Block>
        <Paragraph dangerouslySetInnerHTML={{ __html: cleanHTML }} />
      </Card.Block>
    </Card>
  );
};

export default memo(LoeysingRightLeftColumn);