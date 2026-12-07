import { finnSvar, TestregelResultat } from '@test/util/testregelParser';
import { Testregel } from '@testreglar/api/types';
import { ManuellTestStatus } from '@test/types';

export type Svar = {
  steg: string;
  svar: string;
};

export type ElementResultat =
  | 'samsvar'
  | 'ikkjeForekomst'
  | 'brot'
  | 'advarsel'
  | 'ikkjeTesta'
  | 'ikkjeTestbart';

export type CreateTestResultat = {
  testgrunnlagId: number;
  loeysingId: number;
  testregelId: number;
  sideutvalId: number;
  element?: TestElement;
  testVartUtfoert?: string;
  kommentar?: string;
  ekstraSjekk?: boolean;
};


export type ResultatManuellKontroll = {
  id: number;
  svar: Svar[];
  status: ResultatStatus;
  sistLagra: string;
  brukar?: Brukar;
} & CreateTestResultat;

export type ResultatManuellKontrollViewElement = {
  id:number;
  sistLagra: string;
  testregelKey: string;
  side:string;
  element?:TestElement;
  kommentar?: string;
  ekstraSjekk?: boolean;
  brukar?: string;
}

export type Brukar = {
  brukarnamn: string;
  namn: string;
}

export type TestElement = {
  elementOmtale?: string;
  elementOmtaleHtml?: string;
  elementResultat?: ElementResultat;
  elementUtfall?: string;
  elementUtfallId?: number;
  elementPlassering?: string;
};

export type TestObject = {
  testregelId: number;
  sideutvalId: number;
  loeysingId: number;
  testresultat: ResultatManuellKontroll[],
  status: ManuellTestStatus,
  sideutfall?:ElementResultat
}

export type ResultatStatus =
  | 'Ferdig'
  | 'Deaktivert'
  | 'UnderArbeid'
  | 'IkkjePaabegynt'


export const elementOmtaleSide = 'Side';

export function toElementResultat(
  resultat: TestregelResultat
): ElementResultat {
  if (resultat.type === 'avslutt') {
    switch (resultat.fasit) {
      case 'Ja':
        return 'samsvar';
      case 'Nei':
        return 'brot';
      case 'Ikkje testbart':
        return 'ikkjeTestbart';
    }
  } else {
    return 'ikkjeForekomst';
  }
}

export function findElementOmtale(
  testregel: Testregel,
  svar: Svar[]
): string | undefined {
  if (testregel.testregelSchema != null) {
    const element = JSON.parse(testregel.testregelSchema).element;
    if (element.toLowerCase() === 'side') {
      return elementOmtaleSide;
    } else {
      return finnSvar(element, svar);
    }
  }
}

export type Bilde = {
  id: number;
  bildeURI: string;
  thumbnailURI: string;
  opprettet: Date;
};

export type TestgrunnlagListElement = {
  id: number;
  loeysingId: number;
};

export type RetestRequest = {
  originalTestgrunnlagId: number;
  kontrollId: number;
  loeysingId: number;
};

export type DeleteTestgrunnlagRequest = {
  testgrunnlagId: number;
  kontrollId: number;
}