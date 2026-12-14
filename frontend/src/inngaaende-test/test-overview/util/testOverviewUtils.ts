import { getFullPath } from '@common/util/routeUtils';
import { sanitizeEnumLabel } from '@common/util/stringutils';
import { ResultatManuellKontroll } from '@test/api/types';
import { ManuellTestStatus, Testgrunnlag } from '@test/types';
import { Loeysing } from '@loeysingar/api/types';
import { StyringsdataListElement } from '../../../styringsdata/types';
import { STYRINGSDATA_LOEYSING } from '../../../styringsdata/StyringsdataRoutes';
import { Sideutval } from '../../../kontroll/sideutval/types';

export const filterResultaterForLoeysingTestgrunnlag = (
  resultatliste: ResultatManuellKontroll[],
  loeysingId: number,
  testgrunnlagId: number
) =>
  resultatliste.filter(
    (r) => r.loeysingId === loeysingId && r.testgrunnlagId === testgrunnlagId
  );

export const filterFerdig = (resultater: ResultatManuellKontroll[]) =>
  resultater.filter((r) => r.status === 'Ferdig');
export const getSideutvalForLoeysing = (
  testgrunnlag: Testgrunnlag,
  loeysingId: number
): Sideutval[] =>
  testgrunnlag.sideutval.filter((su) => su.loeysingId === loeysingId);

export const getKombinasjonerTestreglerSideutval = (
  testgrunnlag: Testgrunnlag,
  loeysingId: number
) =>
  testgrunnlag.testreglar.flatMap((tr) =>
    testgrunnlag.sideutval
      .filter((s) => s.loeysingId === loeysingId)
      .map((s) => [tr, s.id])
  );

export function groupSideutvalByLoeysing(
  testgrunnlag: Testgrunnlag
): Map<number, Sideutval[]> {
  return new Map(Map.groupBy(testgrunnlag.sideutval, (su) => su.loeysingId));
}

export function getStyringsdataStatus(
  styringsdata: StyringsdataListElement | undefined
): string | undefined {
  if (!styringsdata) return undefined;
  const isBot = styringsdata.kontrollReaction.botReaksjon === 'reaksjon';
  const isPaalegg = styringsdata.kontrollReaction.paaleggReaksjon === 'reaksjon';
  if (isBot) return 'bot';
  if (isPaalegg) return 'paalegg';
  return undefined;
}

export function teststatus(
  resultatliste: ResultatManuellKontroll[],
  testgrunnlag: Testgrunnlag,
  loeysingId: number
): ManuellTestStatus {
  const kombinasjoner = getKombinasjonerTestreglerSideutval(testgrunnlag, loeysingId);

  if (resultatliste.every((r) => r.status === 'IkkjePaabegynt')) {
    return 'ikkje-starta';
  } else if (
    kombinasjoner.every(([testregelId, sideutvalId]) =>
      resultatliste.some(
        (r) =>
          r.testregelId === testregelId &&
          r.sideutvalId === sideutvalId &&
          r.status === 'Ferdig'
      )
    )
  ) {
    return 'ferdig';
  } else {
    return 'under-arbeid';
  }
}

export function visRetestKnapp(
  testgrunnlag: Testgrunnlag,
  loeysingId: number,
  alleTestgrunnlag: Testgrunnlag[],
  resultater: ResultatManuellKontroll[]
): boolean {
  const isNewest = alleTestgrunnlag
    .filter((t) => t.sideutval.some((s) => s.loeysingId === loeysingId))
    .every((t) => t.id <= testgrunnlag.id);

  if (!isNewest) return false;

  return (
    teststatus(resultater, testgrunnlag, loeysingId) === 'ferdig' &&
    resultater.some((r) => r.element?.elementResultat === 'brot')
  );
}
export const findLoeysingNamn = (loeysingList: Loeysing[], loeysingId: number) =>
  loeysingList.find((l) => l.id === loeysingId)?.namn ?? '';

export const getStyringsdataPath = (
  kontrollId: number,
  loeysingId: number,
  loesysingStyringsdataId: number | undefined
) => {
  const base = getFullPath(
    STYRINGSDATA_LOEYSING,
    { pathParam: ':kontrollId', id: String(kontrollId) },
    { pathParam: ':loeysingId', id: String(loeysingId) }
  );
  return base + (loesysingStyringsdataId ? '?styringsdataId=' + loesysingStyringsdataId : '');
};

export const filterStyringdataForLoeysing = (
  styringsdata: StyringsdataListElement[],
  loeysingId: number
) => styringsdata.find((s) => s.loeysingId === loeysingId);

export function viewTestType(
  etTestgrunnlag: Testgrunnlag,
  etSideutvalIds: number[],
  alleTestgrunnlag: Testgrunnlag[]
) {
  const normalized = sanitizeEnumLabel(etTestgrunnlag.type);
  if (etTestgrunnlag.type === 'RETEST') {
    const countTidligereRetester = alleTestgrunnlag
      .filter((t) => t.type === 'RETEST')
      .filter((t) => t.sideutval.some((s) => etSideutvalIds.includes(s.id)))
      .filter(
        (t) => Date.parse(t.datoOppretta) < Date.parse(etTestgrunnlag.datoOppretta)
      ).length;
    return `${normalized} ${countTidligereRetester + 1}`;
  }
  return normalized;
}

export function getJobstatus(status: ManuellTestStatus): string {
  if (status === 'ikkje-starta') return 'Start testing';
  if (status === 'under-arbeid') return 'Fortsett testing';
  return 'Vis testen';
}
