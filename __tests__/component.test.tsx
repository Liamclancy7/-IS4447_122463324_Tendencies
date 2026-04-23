import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import FormField from '../components/FormField';

describe('FormField', () => {
  it('renders correctly with label and placeholder', () => {
    const { getByText, getByPlaceholderText } = render(
      <FormField
        label="Email"
        placeholder="Enter your email"
        value=""
        onChangeText={() => {}}
      />
    );

    expect(getByText('Email')).toBeTruthy();
    expect(getByPlaceholderText('Enter your email')).toBeTruthy();
  });

  it('fires onChangeText when input changes', () => {
    const mockOnChange = jest.fn();

    const { getByPlaceholderText } = render(
      <FormField
        label="Email"
        placeholder="Enter your email"
        value=""
        onChangeText={mockOnChange}
      />
    );

    fireEvent.changeText(getByPlaceholderText('Enter your email'), 'test@test.com');

    expect(mockOnChange).toHaveBeenCalledWith('test@test.com');
  });
});