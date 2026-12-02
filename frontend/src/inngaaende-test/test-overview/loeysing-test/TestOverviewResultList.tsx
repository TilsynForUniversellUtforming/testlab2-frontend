import {
  ResultatManuellKontroll,
  ResultatManuellKontrollViewElement,
} from '@test/api/types';
import { useTestSession } from '@test/test-overview/hooks/testSessionContext';
import { ColumnDef, createColumnHelper } from '@tanstack/react-table';
import React from 'react';
import TestlabTable from '@common/table/TestlabTable';
import styles from './testform-results.module.scss';
import { PageType } from '@test/types';


const TestOverviewResultList = (resultat: ResultatManuellKontroll[]) => {
  const { testResults, testreglar,pageTypeList } = useTestSession();

  const testregelMap = new Map(testreglar.map(testregel => [testregel.id, testregel.testregelId]));
  const pageTypeMap = new Map(pageTypeList.map(pageType => [pageType.sideId, pageType]));

  const resultElements = mapResultatToTableElement(testResults, testregelMap, pageTypeMap);



  return (
    <div className={styles.testFormResults}>
      <TestlabTable
        data={resultElements}
        defaultColumns={getResultColumns()}
        hasHeader={false}
      ></TestlabTable>
    </div>
  );
};


const columnHelper = createColumnHelper<ResultatManuellKontroll>();


export const getResultColumns = (): Array<ColumnDef<ResultatManuellKontrollViewElement>> => [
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
    cell: (info) => info.getValue(),
  },
];

interface TestOverviewResultListProps {
  testresultList: ResultatManuellKontroll[];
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
      testregelMap.get(r.testregelId) + '-' + (index+1) ||
      r.testregelId.toString() + '-' + (index+1),
    side: pageLabel(pageTypeMap.get(r.sideutvalId)),
    element: r.element,
    kommentar: r.kommentar,
    ekstraSjekk: r.ekstraSjekk,
    brukar: r.brukar?.namn,
  }));
}

function pageLabel(pageType: PageType | undefined): string {
  if (!pageType) {
    return '';
  }
  return `Side ${pageType.sideNr} : (${pageType.pageType})`;
}
export default TestOverviewResultList;