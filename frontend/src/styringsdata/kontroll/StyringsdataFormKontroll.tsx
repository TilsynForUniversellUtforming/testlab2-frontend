import TestlabLinkButton from '@common/button/TestlabLinkButton';
import TestlabForm from '@common/form/TestlabForm';
import TestlabFormInput from '@common/form/TestlabFormInput';
import TestlabFormSelect from '@common/form/TestlabFormSelect';
import TestlabFormTextArea from '@common/form/TestlabFormTextArea';
import { getErrorMessage } from '@common/form/util';
import { ButtonSize, ButtonVariant } from '@common/types';
import { createOptionsFromLiteral } from '@common/util/stringutils';
import { isDefined } from '@common/util/validationUtils';
import {
  Button,
  Card,
  Details,
  Divider,
  ErrorSummary,
  Fieldset,
  Heading,
  Paragraph,
  Tag,
} from '@digdir/designsystemet-react';
import { getIdFromParams } from '@test/util/testregelUtils';
import { useForm, UseFormRegister, UseFormSetValue } from 'react-hook-form';
import { useLoaderData, useParams, useSubmit } from 'react-router';

import { KONTROLL_LISTE } from '../../kontroll/KontrollRoutes';
import SaveButton from '../SaveButton';
import classes from '../styringsdata.module.css';
import {
  KlageType,
  ResultatKlage,
  StyringsdataKontroll,
  StyringsdataKontrollLoaderData,
  StyringsdataKontrollStatus,
} from '../types';

const reaksjonOptions = [
  { value: 'reaksjon', label: 'Ja' },
  { value: 'ingen-reaksjon', label: 'Nei' },
];

const ClearReaksjonButton = ({
  setValue,
  field,
}: {
  setValue: UseFormSetValue<StyringsdataKontroll>;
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
  register: UseFormRegister<StyringsdataKontroll>;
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
      <TestlabFormInput<StyringsdataKontroll>
        label="Klage mottatt dato"
        name={`${klageName}.klageMottattDato` as any}
        type="date"
      />
      <TestlabFormInput<StyringsdataKontroll>
        label="Klage avgjort dato"
        name={`${klageName}.klageAvgjortDato` as any}
        type="date"
      />
      <TestlabFormSelect<StyringsdataKontroll>
        options={options}
        label="Resultat klage tilsyn"
        name={`${klageName}.resultatKlageTilsyn` as any}
      />
      <TestlabFormInput<StyringsdataKontroll>
        label="Klage sendt til departementet"
        name={`${klageName}.klageDatoDepartement` as any}
        type="date"
      />
      <TestlabFormSelect<StyringsdataKontroll>
        options={options}
        label="Resultat klage departement"
        name={`${klageName}.resultatKlageDepartement` as any}
      />
    </>
  );
};

const StyringsdataFormKontroll = () => {
  const { kontrollTittel, arkivreferanse, styringsdata } =
    useLoaderData() as StyringsdataKontrollLoaderData;

  const submit = useSubmit();

  const { kontrollId: kontrollIdParam } = useParams();
  const kontrollId = getIdFromParams(kontrollIdParam);

  const isEdit = isDefined(styringsdata);

   const formMethods = useForm<StyringsdataKontroll>({
      defaultValues: {
        id: styringsdata?.id ?? undefined,
        type: 'kontroll',
        kontrollId: kontrollId,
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
    });

   const onSubmit = (data: StyringsdataKontroll) => {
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

   const { register, watch, formState, setValue } = formMethods;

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
   ]);

   const paaleggError = isDefined(getErrorMessage(formState, 'kontrollReaction.paalegg'));
   const botError = isDefined(getErrorMessage(formState, 'kontrollReaction.bot'));

  return (
    <div className={classes.styringsdata}>
      <div className={classes.styringsdataForm}>
        <Heading level={2} data-size="md">
          {' '}
          Styringsdata {kontrollTittel}
        </Heading>
        {arkivreferanse && <Tag>Arkivreferanse {arkivreferanse}</Tag>}
        <TestlabForm<StyringsdataKontroll>
          formMethods={formMethods}
          onSubmit={onSubmit}
          className={classes.styringsdataForm}
          hasRequiredFields
        >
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
                  Oppstart
                </Heading>
              </div>
            </Heading>
            <Divider color="subtle" />
            <Fieldset>
              <input type="hidden" {...register('id' as const)} />
              <TestlabFormInput<StyringsdataKontroll>
                label="Ansvarleg"
                name="ansvarleg"
                required
              />
              <TestlabFormInput<StyringsdataKontroll>
                label="Oppretta"
                name="oppretta"
                type="date"
              />
              <TestlabFormInput<StyringsdataKontroll>
                label="Frist for gjennomføring"
                name="frist"
                type="date"
              />
              <TestlabFormSelect<StyringsdataKontroll>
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
               <TestlabFormInput<StyringsdataKontroll>
                 label="Frist for gjennomføring"
                 name="eventDates.varselSendtDato"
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
                  Rapport
                </Heading>
              </div>
            </Heading>
            <Divider color="subtle" />
            <Fieldset>
               <TestlabFormInput<StyringsdataKontroll>
                 label="Foreløpig rapport sendt"
                 name="eventDates.foerebelsRapportSendtDato"
                 type="date"
               />
               <TestlabFormInput<StyringsdataKontroll>
                 label="Svar på rapport mottatt"
                 name="eventDates.svarFoerebelsRapportDato"
                 type="date"
               />
               <TestlabFormInput<StyringsdataKontroll>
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
               <TestlabFormInput<StyringsdataKontroll>
                 label="Kontroll avsluttet dato"
                 name="eventDates.kontrollAvsluttaDato"
                 type="date"
               />
               <TestlabFormInput<StyringsdataKontroll>
                 label="Publiser resultater/rapport"
                 name="eventDates.kontrollAvsluttaDato"
                 type="date"
               />
               <TestlabFormInput<StyringsdataKontroll>
                 label="Dato for publisering av resultater"
                 name="eventDates.rapportPublisertDato"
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
                   Saksbehandling
                 </Heading>
               </div>
             </Heading>
             <Divider color="subtle" />
             <Fieldset>
                <TestlabFormSelect<StyringsdataKontroll>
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
                          <TestlabFormInput<StyringsdataKontroll>
                            label="Pålegg vedtak dato"
                            name="kontrollReaction.paalegg.vedtakDato"
                            type="date"
                          />
                          <TestlabFormInput<StyringsdataKontroll>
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
                          <KlageInputs klageType={'paalegg'} register={register} />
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

                          <TestlabFormInput<StyringsdataKontroll>
                            label="Bot (tvangsmulkt) beløp"
                            name="kontrollReaction.bot.beloepDag"
                          />
                          <TestlabFormInput<StyringsdataKontroll>
                            label="Antall dager før økning"
                            name="kontrollReaction.bot.oekingEtterDager"
                          />
                          <div className={classes.oekingType}>
                            <TestlabFormInput<StyringsdataKontroll>
                              label="Økning pr dag"
                              name="kontrollReaction.bot.oekingSats"
                            />
                            <TestlabFormSelect<StyringsdataKontroll>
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
                          <TestlabFormInput<StyringsdataKontroll>
                            label="Når ble vedtak om bot iverksatt?"
                            name="kontrollReaction.bot.vedtakDato"
                            type="date"
                          />
                          <TestlabFormInput<StyringsdataKontroll>
                            label="Startdato for bot"
                            name="kontrollReaction.bot.startDato"
                            type="date"
                          />
                          <TestlabFormInput<StyringsdataKontroll>
                            label="Sluttdato for bot"
                            name="kontrollReaction.bot.sluttDato"
                            type="date"
                          />
                          <TestlabFormTextArea<StyringsdataKontroll>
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
               route={KONTROLL_LISTE}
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

export default StyringsdataFormKontroll;
