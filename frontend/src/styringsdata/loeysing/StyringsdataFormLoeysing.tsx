import TestlabLinkButton from '@common/button/TestlabLinkButton';
import TestlabForm from '@common/form/TestlabForm';
import TestlabFormInput from '@common/form/TestlabFormInput';
import TestlabFormSelect from '@common/form/TestlabFormSelect';
import TestlabFormTextArea from '@common/form/TestlabFormTextArea';
import { getErrorMessage } from '@common/form/util';
import { ButtonSize, ButtonVariant } from '@common/types';
import { idPath } from '@common/util/routeUtils';
import { createOptionsFromLiteral } from '@common/util/stringutils';
import { isDefined } from '@common/util/validationUtils';
import {
  Button,
  Card,
  Details,
  Divider,
  ErrorSummary, Fieldset,
  Heading,
  Paragraph,
  Tag,
} from '@digdir/designsystemet-react';
import { zodResolver } from '@hookform/resolvers/zod';
import { TEST } from '@test/TestingRoutes';
import { getIdFromParams } from '@test/util/testregelUtils';
import { useForm, UseFormRegister, UseFormSetValue } from 'react-hook-form';
import { useLoaderData, useParams, useSubmit } from 'react-router';

import SaveButton from '../SaveButton';
import classes from '../styringsdata.module.css';
import {
  KlageType,
  ResultatKlage,
  StyringsdataLoaderData,
  StyringsdataLoeysing,
  StyringsdataKontrollStatus,
} from '../types';
import { styringsdataValidationSchema } from './styringsdataValidationSchema';
import useFetchSaksbehandler from '../../user/api/hooks';

const reaksjonOptions = [
  { value: 'reaksjon', label: 'Ja' },
  { value: 'ingen-reaksjon', label: 'Nei' },
];

const ClearReaksjonButton = ({
  setValue,
  field,
}: {
  setValue: UseFormSetValue<StyringsdataLoeysing>;
  field: 'paalegg' | 'paaleggKlage' | 'bot' | 'botKlage';
}) => {
  const onClick = () => {
    // Clear data for reaksjon
    setValue(`kontrollReaction.${field}` as any, undefined);
    // Toggle off reajonstype
    const reaksjonField = field === 'paalegg' ? 'paaleggReaksjon' :
                          field === 'paaleggKlage' ? 'paaleggKlageReaksjon' :
                          field === 'bot' ? 'botReaksjon' : 'botKlageReaksjon';
    setValue(`kontrollReaction.${reaksjonField}` as any, 'ingen-reaksjon');
  };

  return (
    <Button onClick={onClick} data-size={ButtonSize.Small}>
      Tøm
    </Button>
  );
};

const KlageInputs = ({
  klageType,
  register,
}: {
  klageType: KlageType;
  register: UseFormRegister<StyringsdataLoeysing>;
}) => {
  const klageName = klageType === 'bot' ? 'kontrollReaction.botKlage' : 'kontrollReaction.paaleggKlage';
  const options = createOptionsFromLiteral<ResultatKlage>([
    'stadfesta',
    'delvis-omgjort',
    'omgjort',
    'oppheva',
  ]);

  return (
    <>
      <input type="hidden" {...register(`${klageName}.id` as const)} />
      <TestlabFormInput<StyringsdataLoeysing>
        label="Klage mottatt dato"
        name={`${klageName}.klageMottattDato` as any}
        type="date"
      />
      <TestlabFormInput<StyringsdataLoeysing>
        label="Klage avgjort dato"
        name={`${klageName}.klageAvgjortDato` as any}
        type="date"
      />
      <TestlabFormSelect<StyringsdataLoeysing>
        options={options}
        label="Resultat klage tilsynet"
        name={`${klageName}.resultatKlageTilsyn` as any}
      />
      <TestlabFormInput<StyringsdataLoeysing>
        label="Klage sendt til departementet"
        name={`${klageName}.klageDatoDepartement` as any}
        type="date"
      />
      <TestlabFormSelect<StyringsdataLoeysing>
        options={options}
        label="Resultat klage departement"
        name={`${klageName}.resultatKlageDepartement` as any}
      />
    </>
  );
};

const StyringsdataFormLoeysing = () => {
  const {
    kontrollTittel,
    arkivreferanse,
    loeysingNamn,
    verksemdNamn,
    styringsdata,
  } = useLoaderData() as StyringsdataLoaderData;

  const { kontrollId: kontrollIdParam, loeysingId: loeysingIdParam } =
    useParams();

  const { saksbehandler } = useFetchSaksbehandler();
  const saksbehandlerOptions =
    saksbehandler?.map((s) => ({
      label: s.name,
      value: s.name,
    })) ?? [];

  const kontrollId = getIdFromParams(kontrollIdParam);
  const loeysingId = getIdFromParams(loeysingIdParam);

  const isEdit = isDefined(styringsdata);

  const submit = useSubmit();


    const formMethods = useForm<StyringsdataLoeysing>({
      defaultValues: {
        id: styringsdata?.id ?? undefined,
        type: 'loeysing',
        kontrollId: kontrollId,
        loeysingId: loeysingId,
        ansvarleg: styringsdata?.ansvarleg ?? '',
        oppretta: styringsdata?.oppretta ?? undefined,
        frist: styringsdata?.frist ?? undefined,
        status: styringsdata?.status ?? undefined,
        sistLagra: styringsdata?.sistLagra ?? undefined,
        eventDates: styringsdata?.eventDates ?? {},
        kontrollReaction: styringsdata?.kontrollReaction ?? {
          reaksjon: 'ingen-reaksjon'
        },
      },
      mode: 'onBlur',
      resolver: zodResolver(styringsdataValidationSchema),
    });

   const { watch, formState, setValue } = formMethods;

   const onSubmit = (data: StyringsdataLoeysing) => {
     if (isEdit) {
       submit(JSON.stringify(data), {
         method: 'put',
         encType: 'application/json',
       });
     } else {
       submit(JSON.stringify(data), {
         method: 'POST',
         encType: 'application/json',
       });
     }
   };

   const [
     reaksjon,
     paaleggReaksjon,
     paaleggKlageReaksjon,
     botReaksjon,
     botKlageReaksjon,
   ] = watch([
     'kontrollReaction.reaksjon',
     'kontrollReaction.paaleggReaksjon',
     'kontrollReaction.paaleggKlageReaksjon',
     'kontrollReaction.botReaksjon',
     'kontrollReaction.botKlageReaksjon',
     'kontrollReaction.bot.oekningType',
   ]);

   const paaleggError = isDefined(getErrorMessage(formState, 'kontrollReaction.paalegg'));
   const botError = isDefined(getErrorMessage(formState, 'kontrollReaction.bot'));

  const { register } = formMethods;

  return (
    <div className={classes.styringsdata}>
      <div className={classes.styringsdataForm}>
        <Heading level={2} data-size="md">
          {' '}
          Styringsdata {loeysingNamn}
        </Heading>
        <Paragraph>Legg til styringsdata for denne løysinga</Paragraph>
        <div className={classes.styringsdataTags}>
          <Tag data-color="second">{kontrollTittel}</Tag>
          <Tag data-color="second">{verksemdNamn}</Tag>
        </div>
        {arkivreferanse && <Tag>{arkivreferanse}</Tag>}
        <TestlabForm<StyringsdataLoeysing>
          formMethods={formMethods as any}
          onSubmit={onSubmit}
          className={classes.styringsdataForm}
          hasRequiredFields
        >
          <input type="hidden" {...register('id' as const)} />

          <TestlabFormSelect
            label="Ansvarleg"
            className={classes.saksbehandler}
            name="ansvarleg"
            id="ansvarleg"
            options={saksbehandlerOptions}
            required
          />

          <TestlabFormInput<StyringsdataLoeysing>
            label="Oppretta"
            name="oppretta"
            type="date"
            required
          />
          <TestlabFormInput<StyringsdataLoeysing>
            label="Frist for gjennomføring"
            name="frist"
            type="date"
            required
          />
          <Card color="second">
            <Heading>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Heading level={2} data-size="xs">
                  Rapport
                </Heading>
              </div>
            </Heading>
            <Divider color="subtle" />
            <Fieldset>
               <TestlabFormInput<StyringsdataLoeysing>
                 label="Foreløpig rapport sendt"
                 name="eventDates.foerebelsRapportSendtDato"
                 type="date"
               />
               <TestlabFormInput<StyringsdataLoeysing>
                 label="Svar på rapport mottatt"
                 name="eventDates.svarFoerebelsRapportDato"
                 type="date"
               />
               <TestlabFormInput<StyringsdataLoeysing>
                 label="Endelig rapport dato"
                 name="eventDates.endeligRapportDato"
                 type="date"
               />
            </Fieldset>
          </Card>
          <Card color="second">
            <Heading>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Heading level={2} data-size="xs">
                  Avslutning
                </Heading>
              </div>
            </Heading>
            <Divider color="subtle" />
            <Fieldset>
               <TestlabFormInput<StyringsdataLoeysing>
                 label="Kontroll avsluttet dato"
                 name="eventDates.kontrollAvsluttaDato"
                 type="date"
               />
               <TestlabFormInput<StyringsdataLoeysing>
                 label="Publiser resultater/rapport"
                 name="eventDates.rapportPublisertDato"
                 type="date"
               />
               <TestlabFormInput<StyringsdataLoeysing>
                 label="Dato for publisering av resultater"
                 name="eventDates.varselSendtDato"
                 type="date"
               />
              <TestlabFormSelect<StyringsdataLoeysing>
                label="Status"
                options={createOptionsFromLiteral<StyringsdataKontrollStatus>([
                  'planlagt',
                  'paagar',
                  'avslutta',
                  'ikkje-aktuell',
                  'forsinka',
                ])}
                name="status"
              />
            </Fieldset>
          </Card>
          <Card color="second">
            <Heading>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <Heading level={2} data-size="xs">
                  Saksbehandling
                </Heading>
              </div>
            </Heading>
            <Divider color="subtle" />
            <Fieldset>
              <Paragraph data-size="sm">
                Ansvarleg for kontrollen kan redigera og leggja til aktivitetar
                i samband med kontroll av denne løysinga.
                <br />
                Desse felta triggar inga handling, det er berre for intern
                oversikt. Dialog med part går føre seg i andre kanalar.
              </Paragraph>
               <TestlabFormSelect<StyringsdataLoeysing>
                 label="Aktivitet"
                 description="Er det forventet å bruke reaksjoner til denne løsningen?"
                 options={reaksjonOptions}
                 name="kontrollReaction.reaksjon"
                 radio
               />
               {reaksjon === 'reaksjon' && (
                 <Details color="first">
                   <Details.Summary>Pålegg</Details.Summary>
                   <Details.Content>
                     <TestlabFormSelect
                       options={reaksjonOptions}
                       label="Skal det gis pålegg om retting"
                       name="kontrollReaction.paaleggReaksjon"
                       radio
                     />
                     {paaleggReaksjon === 'reaksjon' && (
                       <>
                         <input
                           type="hidden"
                           {...register('kontrollReaction.paalegg.id' as const)}
                         />
                         <TestlabFormInput<StyringsdataLoeysing>
                           label="Pålegg vedtak dato"
                           name="kontrollReaction.paalegg.vedtakDato"
                           type="date"
                         />
                         <TestlabFormInput<StyringsdataLoeysing>
                           label="Pålegg frist"
                           name="kontrollReaction.paalegg.frist"
                           type="date"
                         />
                         <ClearReaksjonButton
                           field="paalegg"
                           setValue={setValue}
                         />
                       </>
                     )}
                   </Details.Content>
                   <Details.Summary>Pålegg klage</Details.Summary>
                   <Details.Content>
                     <TestlabFormSelect
                       options={reaksjonOptions}
                       label="Er det klage på pålegg?"
                       name="kontrollReaction.paaleggKlageReaksjon"
                       radio
                     />
                     {paaleggKlageReaksjon === 'reaksjon' && (
                       <>
                         <KlageInputs
                           klageType={'paalegg'}
                           register={register}
                         />
                         <ClearReaksjonButton
                           field="paaleggKlage"
                           setValue={setValue}
                         />
                       </>
                     )}
                   </Details.Content>
                   <Details.Summary>Bot</Details.Summary>
                   <Details.Content>
                     <TestlabFormSelect
                       options={reaksjonOptions}
                       label="Skal det gis bot (tvangsmulkt)?"
                       name="kontrollReaction.botReaksjon"
                       radio
                     />
                     {botReaksjon === 'reaksjon' && (
                       <>
                         <input type="hidden" {...register('kontrollReaction.bot.id' as const)} />

                         <TestlabFormInput<StyringsdataLoeysing>
                           label="Bot (tvangsmulkt) beløp"
                           name="kontrollReaction.bot.beloepDag"
                         />
                         <TestlabFormInput<StyringsdataLoeysing>
                           label="Antall dager før økning"
                           name="kontrollReaction.bot.oekingEtterDager"
                         />
                         <div className={classes.oekingType}>
                           <TestlabFormInput<StyringsdataLoeysing>
                             label="Økning pr dag"
                             name="kontrollReaction.bot.oekingSats"
                           />
                           <TestlabFormSelect<StyringsdataLoeysing>
                             label={''}
                             options={[
                               { value: 'kroner', label: 'NOK' },
                               { value: 'prosent', label: '%' },
                             ]}
                             name="kontrollReaction.bot.oekningType"
                             radio
                             radioInline
                           />
                         </div>
                         <TestlabFormInput<StyringsdataLoeysing>
                           label="Når ble vedtak om bot iverksatt?"
                           name="kontrollReaction.bot.vedtakDato"
                           type="date"
                         />
                         <TestlabFormInput<StyringsdataLoeysing>
                           label="Startdato for bot"
                           name="kontrollReaction.bot.startDato"
                           type="date"
                         />
                         <TestlabFormInput<StyringsdataLoeysing>
                           label="Sluttdato for bot"
                           name="kontrollReaction.bot.sluttDato"
                           type="date"
                         />
                         <TestlabFormTextArea<StyringsdataLoeysing>
                           label="Kommentar"
                           name="kontrollReaction.bot.kommentar"
                         />
                         <ClearReaksjonButton field="bot" setValue={setValue} />
                       </>
                     )}
                   </Details.Content>
                   <Details.Summary>Bot klage</Details.Summary>
                   <Details.Content>
                     <TestlabFormSelect
                       options={reaksjonOptions}
                       label="Er det klage på bot?"
                       name="kontrollReaction.botKlageReaksjon"
                       radio
                     />
                     {botKlageReaksjon === 'reaksjon' && (
                       <>
                         <KlageInputs klageType={'bot'} register={register} />
                         <ClearReaksjonButton
                           field="botKlage"
                           setValue={setValue}
                         />
                       </>
                     )}
                   </Details.Content>
                 </Details>
               )}
              {(botError || paaleggError) && (
                <ErrorSummary data-size="md">
                  <ErrorSummary.Heading>Feil i skjema</ErrorSummary.Heading>
                  <ErrorSummary.List>
                    {botError && (
                      <ErrorSummary.Item>
                        <ErrorSummary.Link href="#">
                          Bot må fylles ut før man kan legge inn klage
                        </ErrorSummary.Link>
                      </ErrorSummary.Item>
                    )}
                    {paaleggError && (
                      <ErrorSummary.Item>
                        <ErrorSummary.Link href="#">
                          Pålegg må fylles ut før man kan legge inn klage
                        </ErrorSummary.Link>
                      </ErrorSummary.Item>
                    )}
                  </ErrorSummary.List>
                </ErrorSummary>
              )}
            </Fieldset>
          </Card>
          <div className={classes.buttons}>
            <TestlabLinkButton
              variant={ButtonVariant.Outline}
              route={TEST}
              ids={[{ pathParam: idPath, id: String(kontrollId) }]}
              title="Naviger tilbake"
            >
              Tilbake
            </TestlabLinkButton>
            <SaveButton />
          </div>
        </TestlabForm>
      </div>
    </div>
  );
};

export default StyringsdataFormLoeysing;
