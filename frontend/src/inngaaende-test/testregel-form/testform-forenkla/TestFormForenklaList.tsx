import { Testregel } from '@testreglar/api/types';
import { ElementResultat, ResultatManuellKontroll } from '@test/api/types';
import { TestResultUpdate } from '@test/types';
import TestFormForenkla from '@test/testregel-form/testform-forenkla/TestFormForenkla';
import { Card, Details, Heading, Paragraph, Switch } from '@digdir/designsystemet-react';
import TestlabStatusTag from '@common/status-badge/TestlabStatusTag';
import style from '../test-form.module.scss';

import commonClasses from '@test/testregel-form/test-form-accordion.module.css';
import React, { useMemo } from 'react';
import TestFormAutomatisk from '@test/testregel-form/testform-automatisk/TestFormAutomatisk';
import DOMPurify from 'dompurify';

interface Props {
  testregel: Testregel;
  resultater: ResultatManuellKontroll[];
  showHelpText: boolean;
  onResultat: (testResultUpdate: TestResultUpdate) => void;
  slettTestelement: (resultatId: number) => void;
  isLoading: boolean;
  isDemoApp: boolean;
  onCreateForenklaResultat?: (resultat: ResultatManuellKontroll) => void;
  onToggleHelpText?: (() => void) | undefined;
}

const TestFormForenklaList = (props: Props) => {
  const resultatList: ResultatManuellKontroll[] = [];

  if (props.resultater.length === 0) {
    resultatList.push(
      createForenklaBaseResultat({
        testregelId: props.testregel.id,
      })
    );
  } else {
    resultatList.push(...props.resultater);
  }

  const isAutomatisk = props.testregel.modus == 'automatisk';
  const isForenkla = props.testregel.modus == 'manuell-forenkla';

  const cleanHTML = useMemo(
    () =>
      DOMPurify.sanitize(props.testregel.definition?.description ?? '', {
        USE_PROFILES: { html: true },
      }),
    [props.testregel.definition?.description]
  );

  const activeResult = props.resultater.length > 0 ? props.resultater[0] : undefined;


  return (
    <div className={style.testForm}>
      <Heading data-size="md" level={3}>
        {props.testregel.namn}
      </Heading>
      <Switch label="Vis helpetekst" onChange={props.onToggleHelpText} />
      <Paragraph className={style.testFormInstruction}>
        <span dangerouslySetInnerHTML={{ __html: cleanHTML }} />
      </Paragraph>
      <div className={commonClasses.skjemaer}>
        {isForenkla && activeResult && (
          <TestFormForenkla
            testregel={props.testregel}
            showHelpText={props.showHelpText}
            onToggleHelpText={props.onToggleHelpText}
            onResultat={props.onResultat}
            slettTestelement={props.slettTestelement}
            isLoading={props.isLoading}
            isDemoApp={props.isDemoApp}
            onCreateForenklaResultat={props.onCreateForenklaResultat}
            activeResult={activeResult}
          />
        )}
        {isAutomatisk &&
          activeResult && (
            <TestFormAutomatisk
              testregel={props.testregel}
              showHelpText={props.showHelpText}
              onResultat={props.onResultat}
              slettTestelement={props.slettTestelement}
              isLoading={props.isLoading}
              isDemoApp={props.isDemoApp}
              onCreateForenklaResultat={props.onCreateForenklaResultat}
              activeResult={activeResult}
            />
          )}
      </div>
    </div>
  );
};

export default TestFormForenklaList;

function createForenklaBaseResultat({
  testregelId,
}: {
  testregelId: number;
}): ResultatManuellKontroll {
  return {
    id: 0,
    svar: [],
    status: 'UnderArbeid',
    testgrunnlagId: 0,
    loeysingId: 0,
    testregelId,
    sideutvalId: 0,
    sistLagra: new Date().toISOString(),
    element: {},
  };
}
