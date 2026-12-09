import TestlabFormRequiredLabel from '@common/form/TestlabFormRequiredLabel';
import { getErrorMessage } from '@common/form/util';
import {
  ErrorSummary,
  Fieldset,
  Label,
  Radio,
  useRadioGroup,
  ValidationMessage,
  Select,
} from '@digdir/designsystemet-react';
import React, { ReactNode } from 'react';
import {
  Control,
  Controller,
  Path,
  useFormContext,
  useWatch,
} from 'react-hook-form';

import { OptionType } from '../types';
import { TestlabInputBaseProps } from './TestlabFormInput';
import { Size } from '@digdir/designsystemet-types';

export type TestlabInputSelectProps<T extends object> =
   TestlabInputBaseProps<T> & {
  options: OptionType[];
  radio?: boolean;
  radioInline?: boolean;
  description?: string;
}

/**
 * A form select component integrated with react-hook-form, supporting text and numeric input.
 *
 * @template T - The type of the form data object.
 * @param {TestlabInputSelectProps<T>} props - The props for the component.
 * @param {string} props.label - Label for the select input.
 * @param {string} [props.description] - Optional description for the select input.
 * @param {OptionType[]} props.options - An array of options for the select input.
 * @param {string} props.name - The name of the input field, correlating to the property in form data.
 * @param {boolean} [props.required=false] - Indicates if the select input is required.
 *
 * @returns {ReactNode}
 */
const TestlabFormSelect = <T extends object>({
  label,
  description,
  options,
  name,
  required = false,
  radio = false,
  radioInline = false,
  size
  }: TestlabInputSelectProps<T>): ReactNode => {
  const { control, formState } = useFormContext<T>();
  const errorMessage = getErrorMessage(formState, name);


  if (radio) {
    return <TestlabFormSelectRadio name={name} control={control} label={label} description={description} required={required} options={options} inline={radioInline} />
  }
  return <TestlabFormSelectCheckbox name={name} control={control} label={label} required={required} options={options} size={size} errorMessage={errorMessage} />

};


interface SelectProps<T extends object> {
  name: Path<T>;
  control: Control<T, any>;
  label: string;
  required: boolean;
  description?: string;
  options: OptionType[];
  inline?: boolean;
}


const TestlabFormSelectCheckbox = <T extends object>(props:SelectProps<T> & {size:Size|undefined; errorMessage:string|undefined}) => {
  const { name, control, label, required, description, options, size, errorMessage } = props;

  return (
    <div className="testlab-form__select">
      <Label htmlFor={name} className="testlab-form__input-label">
        {label}
        {required && <span className="asterisk-color">*</span>}
        {description && (
          <div className="testlab-form__input-sub-label">{description}</div>
        )}
      </Label>
      <Controller
        name={name}
        control={control}
        render={({ field: { onChange, value } }) => (
          <Select value={value ?? ''} onChange={onChange} id={name} data-size={size}>
            <Select.Option value="" label="Velg ett alternativ" disabled>
              Velg ett alternativ
            </Select.Option>
            {options.map((o) => (
              <Select.Option
                value={o.value}
                key={`${o.label}_${o.value}`}
                label={o.label?.toString() ?? o.label}
              >
                {o.label}
              </Select.Option>
            ))}
          </Select>
        )}
      />
      {errorMessage && (
        <ErrorSummary data-size="sm">
          <ErrorSummary.Heading>{errorMessage}</ErrorSummary.Heading>
        </ErrorSummary>
      )}
    </div>
  );};

const TestlabFormSelectRadio = <T extends object>({name,control, label,required,description,options,inline}:SelectProps<T>) => {
  const selectedValue = useWatch({ control, name });
  const { getRadioProps, validationMessageProps } = useRadioGroup({
    name: name,
    value: selectedValue !== undefined && selectedValue !== null
      ? String(selectedValue)
      : undefined,
  });

  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { onChange } }) => (
        <div className="testlab-form__select">
          <Fieldset>
            <Fieldset.Legend>
              <TestlabFormRequiredLabel label={label} required={required} />
            </Fieldset.Legend>
            <Fieldset.Description>{description}</Fieldset.Description>
            <div
              style={
                inline
                  ? { display: 'flex', flexDirection: 'row', gap: '1rem' }
                  : undefined
              }
            >
              {options.map((o) => {
                const radioProps = getRadioProps(o.value.toString());
                return (
                  <Radio
                    label={o.elementLabel ?? o.label}
                    {...radioProps}
                    key={o.value}
                    onChange={(event) => {
                      radioProps.onChange?.(event);
                      onChange(o.value);
                    }}
                    disabled={o.disabled}
                  />
                );
              })}
            </div>
            <ValidationMessage {...validationMessageProps} />
          </Fieldset>
        </div>
      )}
    />
  );
};

export default TestlabFormSelect;
