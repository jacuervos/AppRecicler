import React from 'react';
import {StyleSheet, Text} from 'react-native';
import {Dropdown} from 'react-native-element-dropdown';
import {IPrincipalInputSelect} from './IPrincipalInputSelect';
import {colors, fontFamily} from '../../utils/constants';

export const PrincipalInputSelect: React.FC<IPrincipalInputSelect> = ({
  label,
  value,
  valueChange,
  change,
  options,
  style,
  error,
  errorMessage,
}) => {
  return (
    <>
      <Dropdown
        style={[
          style,
          {
            borderBottomColor: error ? colors.error : colors.black,
            borderBottomWidth: error ? 2 : 0.5,
          },
        ]}
        placeholderStyle={{color: error ? colors.error : colors.text}}
        selectedTextStyle={{color: colors.text}}
        iconColor={error ? colors.error : colors.text}
        data={options}
        placeholder={label}
        search={false}
        maxHeight={300}
        labelField="label"
        valueField="value"
        value={value}
        onChange={item => {
          change(valueChange, item.value);
        }}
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
