import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import Button from '@/components/ui/Button';
import { COLORS, CURRENCY, RADIUS, SPACING, TYPE } from '@/constants';

/** Asks for monthly income in place, when there is nothing to plan against yet. */
export default function IncomeForm({ onSave }: { onSave: (paise: number) => Promise<void> }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  const save = async () => {
    const rupees = parseInt(value.replace(/\D/g, ''), 10) || 0;
    if (rupees <= 0) {
      setError('Enter an amount above ₹0.');
      return;
    }
    try {
      await onSave(CURRENCY.rupeesToPaise(rupees));
    } catch (e) {
      console.warn('Saving income failed', e);
      setError("Your income wasn't saved. Try again.");
    }
  };

  return (
    <View>
      <Text style={styles.question}>What do you take home each month?</Text>
      <View style={styles.form}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={v => { setValue(v); setError(''); }}
          onSubmitEditing={save}
          placeholder="42,000"
          placeholderTextColor={COLORS.onFillMuted}
          keyboardType="number-pad"
          returnKeyType="done"
          maxLength={9}
          accessibilityLabel="Monthly take-home pay in rupees"
        />
        <Button label="Save" kind="onFill" onPress={save} />
      </View>
      <Text style={styles.help} accessibilityLiveRegion="polite">
        {error || 'FlowWise uses it to work out a daily amount. You can change it later.'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  question: { ...TYPE.amountLarge, color: COLORS.onFill },
  form: { flexDirection: 'row', gap: SPACING.xs, marginTop: SPACING.md },
  input: {
    fontFamily: TYPE.body.fontFamily,
    fontSize: TYPE.body.fontSize,
    flex: 1,
    minWidth: 0,
    minHeight: 52,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.onFill,
    borderRadius: RADIUS.md,
    color: COLORS.onFill,
  },
  help: { ...TYPE.body, color: COLORS.onFill, marginTop: SPACING.md },
});
