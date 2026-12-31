import React from 'react';
import { ATMTextField, type ATMTextFieldProps } from './ATMTextField';

export type ATMDatePickerProps = Omit<ATMTextFieldProps, 'type'>;

export const ATMDatePicker: React.FC<ATMDatePickerProps> = (props) => (
  <ATMTextField type="date" {...props} />
);
