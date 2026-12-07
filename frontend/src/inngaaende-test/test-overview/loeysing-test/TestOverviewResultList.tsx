import {
  ResultatManuellKontroll,
  ResultatManuellKontrollViewElement,
} from '@test/api/types';
import { useTestSession } from '@test/test-overview/hooks/testSessionContext';
import { useTestResultatActions } from '@test/test-overview/hooks/useTestResultatActions';
import { ColumnDef } from '@tanstack/react-table';
import TestlabTable from '@common/table/TestlabTable';
import styles from './testform-results.module.scss';
import { ActiveTest, PageType } from '@test/types';
import { Button } from '@digdir/designsystemet-react';
import { ButtonColor, ButtonSize } from '@common/types';
import { PencilIcon, TrashIcon, ExclamationmarkTriangleIcon } from '@navikt/aksel-icons';
import { Testregel } from '@testreglar/api/types';

interface TestOverviewResultListProps {
  onSetActiveResult?: (resultat: ResultatManuellKontroll) => void;
}

const TestOverviewResultList = ({
  onSetActiveResult,
}: TestOverviewResultListProps) => {
  const { testResults, testreglar, pageTypeList, setActiveTest, activeTest } =
    useTestSession();
  const { slettTestelement } = useTestResultatActions();

  const activeTestresultList = activeTest?.testResultList ?? testResults


  const testregelMap = new Map(
    testreglar.map((testregel) => [testregel.id, testregel.testregelId])
  );
  const pageTypeMap = new Map(
    pageTypeList.map((pageType) => [pageType.sideId, pageType])
  );


  const resultElements = mapResultatToTableElement(
    activeTestresultList,
    testregelMap,
    pageTypeMap
  );

  console.log('TeactiveTestresultList', resultElements);


  const handleEdit = (resultatId: number) => {
    const resultat = activeTestresultList.find(
      (result) => result.id === resultatId
    );
    if(resultat!==undefined && onSetActiveResult) {
      onSetActiveResult(resultat);
      setActiveTest(
        findActiveTestForResult(activeTestresultList, testreglar, resultat)
      );
    }

  };

  const handleDelete = (resultatId: number) => {
    const resultat = activeTestresultList.find(
      (result) => result.id === resultatId
    );
    const testregel = testreglar.find(
      (regel) => regel.id === resultat?.testregelId
    );

    if (!resultat || !testregel) return;

    const activeTestForDelete: ActiveTest = {
      testregel,
      testResultList: activeTestresultList.filter(
        (result) =>
          result.testregelId === resultat.testregelId &&
          result.sideutvalId === resultat.sideutvalId
      ),
    };

    void slettTestelement(activeTestForDelete, resultatId);
  };

  return (
    <div className={styles.testFormResults}>
      <TestlabTable
        data={resultElements}
        defaultColumns={getResultColumns(handleEdit, handleDelete)}
        hasHeader={false}
      />
    </div>
  );
};

export const getResultColumns = (
  onEdit: (resultatId: number) => void,
  onDelete: (resultatId: number) => void
): Array<ColumnDef<ResultatManuellKontrollViewElement>> => [
  {
    id: 'actions',
    header: '',
    cell: ({ row }) => (
      <div className={styles.resultActions}>
        <Button
          type="button"
          data-size={ButtonSize.Small}
          data-color={ButtonColor.Primary}
          title="Rediger resultat"
          aria-label="Rediger resultat"
          onClick={() => onEdit(row.original.id)}
        >
          <PencilIcon aria-hidden />
        </Button>
        <Button
          type="button"
          data-color={ButtonColor.Danger}
          data-size={ButtonSize.Small}
          title="Slett resultat"
          aria-label="Slett resultat"
          onClick={() => onDelete(row.original.id)}
        >
          <TrashIcon aria-hidden />
        </Button>
      </div>
    ),
  },
  {
    accessorFn: (row) => row.testregelKey,
    header: 'NR',
    cell: (info) => info.getValue(),
  },
  {
    accessorKey: 'side',
    header: 'Side',
    cell: (info) => info.getValue(),
  },
  {
    accessorKey: 'element.elementOmtale',
    header: 'Element',
    cell: (info) => info.getValue(),
  },
  {
    accessorKey: 'element.elementUtfall',
    header: 'Utfall',
    cell: (info) => info.getValue() || '-',
  },
  {
    accessorKey: 'element.elementResultat',
    header: 'Resultat',
    cell: (info) => info.getValue() || '-',
  },
  {
    accessorKey: 'brukar',
    header: 'Testet av',
    cell: (info) => info.getValue() || '-',
  },
  {
    accessorKey: 'kommentar',
    header: 'Kommentar',
    cell: (info) => info.getValue() || '-',
  },
  {
    accessorKey: 'sistLagra',
    header: 'Sist endret',
    cell: (info) => info.getValue(),
  },
  {
    accessorKey: 'ekstraSjekk',
    header: 'Flagget',
    cell: (info) =>
      info.getValue() ? (
        <div className={styles.flaggedIcon}>
          <ExclamationmarkTriangleIcon />
        </div>
      ) : null,
  },
];

function filterResultatByTestregel(
  resultat: ResultatManuellKontroll[],
  testregelId: number
): ResultatManuellKontroll[] {
  return resultat.filter((result) => result.testregelId === testregelId);
}

function mapResultatToTableElement(
  resultat: ResultatManuellKontroll[],
  testregelMap: Map<number, string>,
  pageTypeMap: Map<number, PageType>
): ResultatManuellKontrollViewElement[] {
  return resultat.map((r, index) => ({
    id: r.id,
    sistLagra: r.sistLagra,
    testregelKey:
      testregelMap.get(r.testregelId) + '-' + (index + 1) ||
      r.testregelId.toString() + '-' + (index + 1),
    side: pageLabel(pageTypeMap.get(r.sideutvalId)),
    element: r.element,
    kommentar: r.kommentar,
    ekstraSjekk: r.ekstraSjekk,
    brukar: r.brukar?.namn,
  }));
}

function pageLabel(pageType: PageType | undefined): string {
  if (!pageType) return '';
  return `Side ${pageType.sideNr} : (${pageType.pageType})`;
}

function findActiveTestForResult(
  resultatList: ResultatManuellKontroll[],
  testreglar: Testregel[],
  resultat: ResultatManuellKontroll
): ActiveTest | undefined {

  const testregel = testreglar.find(
    (regel) => regel.id === resultat.testregelId
  );
  if (!testregel) return undefined;

  const testResultList = filterResultatByTestregel(
    resultatList,
    resultat.testregelId
  );

  return {
    testregel,
    testResultList,
  };

}

export default TestOverviewResultList;
