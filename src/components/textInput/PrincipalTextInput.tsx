import React from 'react';
import {StyleSheet, Text} from 'react-native';
import {TextInput} from 'react-native-paper';
import {IPrincipalTextInput} from './IPrincipalTextInput';
import {colors, fontFamily} from '../../utils/constants';

export const PrincipalTextInput: React.FC<IPrincipalTextInput> = ({
  value,
  valueChange,
  change,
  style,
  label,
  mode,
  security,
  keyboard,
  error,
  errorMessage,
}) => {
  return (
    <>
      <TextInput
        label={label}
        value={value}
        onChangeText={text => change(valueChange, text)}
        mode={mode}
        style={style}
        keyboardType={keyboard}
        theme={{
          colors: {
            primary: colors.primary,
            error: colors.error,
            text: colors.black,
          },
        }}
        textColor={colors.text}
        secureTextEntry={security}
        error={error}
      />
      {error && !!errorMessage && (
        <Text style={styles.errorText}>{errorMessage}</Text>
      )}
    </>
  );
};

const styles = StyleSheet.create({
  errorText: {
    width: '90%',
    alignSelf: 'center',
    color: colors.error,
    fontSize: 12,
    marginTop: 4,
    fontFamily: fontFamily.fontFamilyRegular,
  },
});
