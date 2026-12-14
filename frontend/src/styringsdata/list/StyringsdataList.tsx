import {
  ReaksjonsType,
  StyringsdataEnum, StyringsdataKontrollStatus,
  StyringsdataListElement,
  StyringsdataResult,
} from '../types';
import { useLoaderData } from 'react-router';
import TestlabTable from '@common/table/TestlabTable';
import { getResultColumns } from '@test/test-overview/loeysing-test/TestOverviewResultList';
import { ColumnDef } from '@tanstack/react-table';
import { ResultatManuellKontrollViewElement } from '@test/api/types';

const StyringsdataList = () => {

  const data = useLoaderData() as StyringsdataListElement[];


return (<>
  <div>Velg ein kontroll for å vise styringsdata</div>
  <TestlabTable
    data={data}
    defaultColumns={columDefinitions()}
    hasHeader={true}
  />
</>);

};


function columDefinitions(
): Array<ColumnDef<StyringsdataListElement>> {
  return [
    {
      header: 'Løysing',
      accessorKey: 'loeysing.namn',
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cell: (info) => mapStatus(info.getValue() as StyringsdataKontrollStatus),
    },
    {
      header: 'Oppretta',
      accessorKey: 'oppretta',
    },
    {
      header: 'Frist',
      accessorKey: 'frist',
    },
    {
      header: 'Brot testa krav',
      accessorKey: 'brotSuksesskriterium',
    },
    {
      id: 'reaksjon',
      header: 'Reaksjon',
      cell: (info) => mapReaksjonType(info.row.original.reaksjon),
    },
    {
      id: 'reaksjonType',
      header: 'Reaksjon type',
      cell: (info) => getReaksjon(info.row.original),
    },
    {
      id: 'boetesats',
      header: 'Bøtesats',
      cell: (info) => info.row.original.bot?.beloepDag,
    },
    {
      header: 'Jurist',
      accessorKey: 'ansvarleg',
    },
  ];
}


function mapStatus(status: StyringsdataKontrollStatus): StyringsdataEnum {
  switch (status) {
    case 'planlagt':
      return StyringsdataEnum.planlagt;
    case 'paagar':
      return StyringsdataEnum.paagar;
    case 'avslutta':
      return StyringsdataEnum.avslutta;
    case 'ikkje-aktuell':
      return StyringsdataEnum['ikkje-aktuell'];
    case 'forsinka':
      return StyringsdataEnum.forsinka;
  }
}


function getReaksjon(styringsdataElement: StyringsdataListElement): string | undefined {
  if (styringsdataElement.reaksjon !== 'ingen-reaksjon') {
    if(styringsdataElement.botKlage!==undefined) {
      return 'Klage på bot';
    } else if (styringsdataElement.bot !== undefined) {
      return 'Bot';
    } else if (styringsdataElement.paaleggKlage!==undefined) {
      return 'Klage på pålegg';
    } else if (styringsdataElement.paalegg!==undefined) {
      return 'Pålegg';
    }
  }
  return undefined;
}

function mapReaksjonType(reakson: ReaksjonsType): string  {
  if(reakson == 'ingen-reaksjon') {
    return 'Nei';
  }
  return 'Ja';
}
export default StyringsdataList;