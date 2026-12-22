import { View, Text, TouchableOpacity, StyleSheet, SectionList, TextInput } from 'react-native';
import { useState, useMemo } from 'react';
import { useSQLiteContext } from 'expo-sqlite';
import Icon from '@/components/ui/Icon';
import ScreenHeader from '@/components/ui/ScreenHeader';
import Screen from '@/components/ui/Screen';
import ErrorState from '@/components/ui/ErrorState';
import { useLoad } from '@/hooks/useLoad';
import TransactionRow, { categoryLabel, type Transaction } from '@/components/transactions/TransactionRow';
import { COLORS, FONTS, FONT_SIZE, SPACING, RADIUS } from '@/constants';

type FilterMode = 'all' | 'expense' | 'income';

const NONE: Transaction[] = [];

export default function AllTransactionsScreen() {
  const db = useSQLiteContext();
  const { data, failed, reload } = useLoad(
    () => db.getAllAsync<Transaction>('SELECT * FROM transactions ORDER BY transaction_date DESC, id DESC'),
    [db]
  );
  const transactions = data ?? NONE;
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<FilterMode>('all');

  const filtered = useMemo(() => {
    let list = transactions;
    if (filter !== 'all') list = list.filter(t => t.type === filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(t =>
        categoryLabel(t.category).toLowerCase().includes(q) ||
        (t.note && t.note.toLowerCase().includes(q))
      );
    }
    return list;
  }, [transactions, filter, search]);

  // Group by month
  const grouped = useMemo(() => {
    const map: Record<string, Transaction[]> = {};
    filtered.forEach(tx => {
      const d = new Date(tx.transaction_date);
      const key = d.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });
      if (!map[key]) map[key] = [];
      map[key].push(tx);
    });
    return Object.entries(map).map(([title, rows]) => ({ title, data: rows }));
  }, [filtered]);

  return (
    <Screen>
      <ScreenHeader title="All transactions" />

      <View style={styles.searchBar}>
        <View style={styles.searchIcon}><Icon name="search" color={COLORS.textSecondary} size={20} /></View>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by category or note…"
          placeholderTextColor={COLORS.textTertiary}
          value={search}
              accessibilityLabel="Search transactions"
          onChangeText={setSearch}
        />
        {search ? (
          <TouchableOpacity onPress={() => setSearch('')} style={styles.clearIcon} accessibilityRole="button" accessibilityLabel="Clear search">
            <Icon name="close" color={COLORS.textSecondary} size={18} />
          </TouchableOpacity>
        ) : null}
      </View>

      <View style={styles.filterRow}>
        {(['all', 'expense', 'income'] as FilterMode[]).map(f => (
          <TouchableOpacity
            key={f}
            style={[styles.filterChip, filter === f && styles.filterChipActive]}
            onPress={() => setFilter(f)}
            accessibilityRole="radio"
            accessibilityState={{ checked: filter === f }}
          >
            <Text style={[styles.filterText, filter === f && styles.filterTextActive]}>
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {failed ? <ErrorState what="Your transactions" onRetry={reload} /> : !data ? null : (
        <SectionList
          sections={grouped}
          keyExtractor={tx => String(tx.id)}
          contentContainerStyle={styles.scrollContent}
          stickySectionHeadersEnabled={false}
          keyboardShouldPersistTaps="handled"
          renderSectionHeader={({ section }) => (
            <Text style={styles.monthHeader} accessibilityRole="header">{section.title}</Text>
          )}
          renderItem={({ item, index, section }) => <TransactionRow tx={item} last={index === section.data.length - 1} />}
          ListEmptyComponent={
            <View style={styles.empty}>
              <View style={styles.emptyIcon}><Icon name="inbox" color={COLORS.textSecondary} size={48} /></View>
              <Text style={styles.emptyText}>
                {transactions.length === 0 ? 'Expenses you add will show here.' : 'Nothing matches your search.'}
              </Text>
            </View>
          }
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: SPACING.screenHorizontal,
    backgroundColor: COLORS.surfaceElevated,
    borderRadius: RADIUS.md,
    paddingHorizontal: SPACING.md,
    borderWidth: 1,
    borderColor: COLORS.borderControl,
    marginBottom: SPACING.md,
  },
  searchIcon: { marginRight: SPACING.sm },
  searchInput: {
    flex: 1,
    paddingVertical: SPACING.md,
    fontFamily: FONTS.body,
    fontSize: FONT_SIZE.body,
    color: COLORS.textPrimary,
  },
  clearIcon: { paddingLeft: SPACING.sm },
  filterRow: {
    flexDirection: 'row',
    paddingHorizontal: SPACING.screenHorizontal,
    gap: SPACING.sm,
    marginBottom: SPACING.md,
  },
  filterChip: {
    paddingVertical: SPACING.xs,
    paddingHorizontal: SPACING.md,
    borderRadius: RADIUS.pill,
    backgroundColor: COLORS.surfaceElevated,
    borderWidth: 1,
    borderColor: COLORS.borderEmphasized,
  },
  filterChipActive: {
    backgroundColor: COLORS.primaryBg,
    borderColor: COLORS.primaryBorder,
  },
  filterText: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.caption,
    color: COLORS.textSecondary,
  },
  filterTextActive: { color: COLORS.primary },
  scrollContent: {
    paddingHorizontal: SPACING.screenHorizontal,
    paddingBottom: SPACING.huge,
  },
  monthHeader: {
    fontFamily: FONTS.bodyMedium,
    fontSize: FONT_SIZE.caption,
    color: COLORS.textSecondary,
    marginTop: SPACING.xl,
    marginBottom: SPACING.sm,
  },
  empty: { alignItems: 'center', paddingTop: SPACING.xxxl * 2 },
  emptyIcon: { marginBottom: SPACING.md },
  emptyText: {
    fontFamily: FONTS.body,
    fontSize: FONT_SIZE.body,
    color: COLORS.textSecondary,
  },
});
