import { Link } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';

import {
  ActivityIndicator,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  getInstruments,
  Instrument,
  MarketDataSource,
} from '../../services/api';

export default function MarketScreen() {
  const [instruments, setInstruments] =
    useState<Instrument[]>([]);

  const [search, setSearch] = useState('');

  const [loading, setLoading] = useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [dataSource, setDataSource] =
    useState<MarketDataSource>('LIVE');

  const [lastUpdated, setLastUpdated] =
    useState<string | null>(null);

  useEffect(() => {
    loadInstruments();
  }, []);

  async function loadInstruments() {
    try {
      setLoading(true);
      setError(null);

      const result =
        await getInstruments();

      setInstruments(
        result.instruments,
      );

      setDataSource(
        result.source,
      );

      setLastUpdated(
        result.lastUpdated,
      );
    } catch {
      setError(
        'Instrumentus neizdevās ielādēt.',
      );
    } finally {
      setLoading(false);
    }
  }

  const filteredInstruments =
    useMemo(() => {
      const query =
        search
          .trim()
          .toLowerCase();

      if (!query) {
        return instruments;
      }

      return instruments.filter(
        (instrument) =>
          instrument.symbol
            .toLowerCase()
            .includes(query) ||
          instrument.name
            .toLowerCase()
            .includes(query),
      );
    }, [instruments, search]);

  function renderInstrument({
    item,
  }: {
    item: Instrument;
  }) {
    const isPositive =
      item.changePercent >= 0;

    return (
      <Link
        href={{
          pathname:
            '/instrument/[symbol]',
          params: {
            symbol: item.symbol,
          },
        }}
        asChild
      >
        <Pressable
          style={styles.instrumentRow}
        >
          <View
            style={styles.instrumentLeft}
          >
            <View
              style={styles.symbolBox}
            >
              <Text
                style={styles.symbolLetter}
              >
                {item.symbol.charAt(0)}
              </Text>
            </View>

            <View
              style={styles.instrumentInfo}
            >
              <Text style={styles.symbol}>
                {item.symbol}
              </Text>

              <Text style={styles.name}>
                {item.name}
              </Text>

              <Text style={styles.type}>
                {item.type === 'ETF'
                  ? 'ETF'
                  : 'Akcija'}
              </Text>
            </View>
          </View>

          <View style={styles.priceBlock}>
            <Text style={styles.price}>
              {item.price.toFixed(2)} €
            </Text>

            <Text
              style={[
                styles.change,
                isPositive
                  ? styles.positive
                  : styles.negative,
              ]}
            >
              {isPositive ? '+' : ''}
              {item.changePercent.toFixed(
                2,
              )}
              %
            </Text>
          </View>
        </Pressable>
      </Link>
    );
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator
          size="large"
          color="#7267D9"
        />

        <Text style={styles.loadingText}>
          Ielādē tirgus datus...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>
          Neizdevās ielādēt tirgu
        </Text>

        <Text style={styles.errorText}>
          {error}
        </Text>

        <Pressable
          style={styles.retryButton}
          onPress={loadInstruments}
        >
          <Text
            style={styles.retryButtonText}
          >
            Mēģināt vēlreiz
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.page}>
      <View style={styles.phoneShell}>
        <View style={styles.header}>
          <Text style={styles.brand}>
            augt
          </Text>

          <Text style={styles.headerTitle}>
            Tirgus
          </Text>
        </View>

        <FlatList
          data={filteredInstruments}
          keyExtractor={(item) =>
            item.symbol
          }
          renderItem={renderInstrument}
          showsVerticalScrollIndicator={
            false
          }
          contentContainerStyle={
            styles.content
          }
          ListHeaderComponent={
            <>
              <Text style={styles.title}>
                Ko vēlies izpētīt?
              </Text>

              <Text
                style={styles.subtitle}
              >
                Reāli dati, virtuāli
                darījumi.
              </Text>

              {dataSource ===
                'CACHE' && (
                <View
                  style={styles.offlineBox}
                >
                  <Text
                    style={
                      styles.offlineTitle
                    }
                  >
                    Offline dati
                  </Text>

                  <Text
                    style={
                      styles.offlineText
                    }
                  >
                    Tiek rādītas pēdējās
                    saglabātās tirgus
                    cenas.
                    {lastUpdated
                      ? ` Atjaunots ${new Date(
                          lastUpdated,
                        ).toLocaleString(
                          'lv-LV',
                        )}.`
                      : ''}
                  </Text>
                </View>
              )}

              {dataSource ===
                'LIVE' && (
                <View
                  style={styles.liveRow}
                >
                  <View
                    style={
                      styles.liveDot
                    }
                  />

                  <Text
                    style={
                      styles.liveText
                    }
                  >
                    Tirgus dati
                    atjaunoti
                  </Text>
                </View>
              )}

              <View
                style={
                  styles.searchContainer
                }
              >
                <Text
                  style={styles.searchIcon}
                >
                  ⌕
                </Text>

                <TextInput
                  value={search}
                  onChangeText={setSearch}
                  placeholder="Meklēt akciju vai ETF"
                  placeholderTextColor="#9997A6"
                  style={styles.searchInput}
                  autoCapitalize="characters"
                />

                {search.length > 0 && (
                  <Pressable
                    onPress={() =>
                      setSearch('')
                    }
                    style={
                      styles.clearButton
                    }
                  >
                    <Text
                      style={
                        styles.clearText
                      }
                    >
                      ×
                    </Text>
                  </Pressable>
                )}
              </View>

              <View
                style={
                  styles.sectionHeader
                }
              >
                <Text
                  style={
                    styles.sectionTitle
                  }
                >
                  Instrumenti
                </Text>

                <Text
                  style={
                    styles.instrumentCount
                  }
                >
                  {
                    filteredInstruments.length
                  }
                </Text>
              </View>
            </>
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text
                style={styles.emptyTitle}
              >
                Nekas netika atrasts
              </Text>

              <Text
                style={styles.emptyText}
              >
                Pamēģini citu simbolu vai
                uzņēmuma nosaukumu.
              </Text>

              <Pressable
                style={
                  styles.clearSearchButton
                }
                onPress={() =>
                  setSearch('')
                }
              >
                <Text
                  style={
                    styles.clearSearchText
                  }
                >
                  Notīrīt meklēšanu
                </Text>
              </Pressable>
            </View>
          }
        />
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: '#EFEFF4',
    alignItems: 'center',
  },

  phoneShell: {
    flex: 1,
    width: '100%',
    maxWidth: 430,
    backgroundColor: '#F7F7FB',
  },

  header: {
    height: 64,
    paddingHorizontal: 18,
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E9E8EF',
  },

  brand: {
    color: '#222138',
    fontSize: 18,
    fontWeight: '700',
  },

  headerTitle: {
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    color: '#222138',
    fontSize: 15,
    fontWeight: '600',
  },

  content: {
    padding: 20,
    paddingBottom: 40,
  },

  title: {
    color: '#222138',
    fontSize: 26,
    fontWeight: '700',
  },

  subtitle: {
    marginTop: 5,
    color: '#6D6B7D',
    fontSize: 13,
  },

  offlineBox: {
    marginTop: 16,
    padding: 13,
    borderRadius: 13,
    backgroundColor: '#FFF4E5',
  },

  offlineTitle: {
    color: '#8A5A00',
    fontSize: 12,
    fontWeight: '700',
  },

  offlineText: {
    marginTop: 4,
    color: '#6D6B7D',
    fontSize: 11,
    lineHeight: 16,
  },

  liveRow: {
    marginTop: 13,
    flexDirection: 'row',
    alignItems: 'center',
  },

  liveDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#287A64',
  },

  liveText: {
    marginLeft: 6,
    color: '#6D6B7D',
    fontSize: 10,
  },

  searchContainer: {
    marginTop: 16,
    height: 48,
    borderRadius: 15,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
  },

  searchIcon: {
    color: '#9997A6',
    fontSize: 18,
  },

  searchInput: {
    flex: 1,
    marginLeft: 9,
    color: '#222138',
    fontSize: 13,
    outlineStyle: 'none',
  } as any,

  clearButton: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },

  clearText: {
    color: '#9997A6',
    fontSize: 20,
  },

  sectionHeader: {
    marginTop: 25,
    marginBottom: 7,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  sectionTitle: {
    color: '#222138',
    fontSize: 17,
    fontWeight: '700',
  },

  instrumentCount: {
    color: '#584DBD',
    fontSize: 11,
    fontWeight: '700',
  },

  instrumentRow: {
    minHeight: 78,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E9E8EF',
    paddingVertical: 13,
  },

  instrumentLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },

  symbolBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    backgroundColor: '#242342',
    alignItems: 'center',
    justifyContent: 'center',
  },

  symbolLetter: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },

  instrumentInfo: {
    flex: 1,
    marginLeft: 12,
  },

  symbol: {
    color: '#222138',
    fontSize: 14,
    fontWeight: '700',
  },

  name: {
    marginTop: 2,
    color: '#6D6B7D',
    fontSize: 11,
  },

  type: {
    marginTop: 3,
    color: '#9997A6',
    fontSize: 9,
  },

  priceBlock: {
    alignItems: 'flex-end',
  },

  price: {
    color: '#222138',
    fontSize: 14,
    fontWeight: '700',
  },

  change: {
    marginTop: 4,
    fontSize: 10,
    fontWeight: '700',
  },

  positive: {
    color: '#287A64',
  },

  negative: {
    color: '#B64C5A',
  },

  empty: {
    marginTop: 45,
    alignItems: 'center',
  },

  emptyTitle: {
    color: '#222138',
    fontSize: 15,
    fontWeight: '700',
  },

  emptyText: {
    marginTop: 6,
    color: '#6D6B7D',
    fontSize: 12,
    textAlign: 'center',
  },

  clearSearchButton: {
    marginTop: 15,
    height: 42,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: '#EEECFF',
    justifyContent: 'center',
  },

  clearSearchText: {
    color: '#584DBD',
    fontSize: 11,
    fontWeight: '700',
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F7F7FB',
  },

  loadingText: {
    marginTop: 10,
    color: '#6D6B7D',
    fontSize: 12,
  },

  errorTitle: {
    color: '#222138',
    fontSize: 17,
    fontWeight: '700',
  },

  errorText: {
    marginTop: 5,
    color: '#B64C5A',
    fontSize: 12,
  },

  retryButton: {
    marginTop: 16,
    height: 44,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#7267D9',
    justifyContent: 'center',
  },

  retryButtonText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});