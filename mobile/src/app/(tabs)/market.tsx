import {
  router,
  useFocusEffect,
} from 'expo-router';

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import {
  getInstruments,
  getMarketPage,
  Instrument,
  MarketDataSource,
  searchMarketInstruments,
} from '../../services/api';

type MarketFilter =
  | 'ALL'
  | 'STOCK'
  | 'ETF';

const PAGE_SIZE = 20;

const FILTERS: {
  key: MarketFilter;
  label: string;
}[] = [
  {
    key: 'ALL',
    label: 'Visi',
  },
  {
    key: 'STOCK',
    label: 'Akcijas',
  },
  {
    key: 'ETF',
    label: 'ETF',
  },
];

export default function MarketScreen() {
  const [
    instruments,
    setInstruments,
  ] =
    useState<Instrument[]>([]);

  const [
    catalogOffset,
    setCatalogOffset,
  ] =
    useState(0);

  const [
    search,
    setSearch,
  ] =
    useState('');

  const [
    searchResults,
    setSearchResults,
  ] =
    useState<Instrument[]>([]);

  const [
    searchLoading,
    setSearchLoading,
  ] =
    useState(false);

  const [
    filter,
    setFilter,
  ] =
    useState<MarketFilter>(
      'ALL',
    );

  const [
    loading,
    setLoading,
  ] =
    useState(true);

  const [
    loadingMore,
    setLoadingMore,
  ] =
    useState(false);

  const [
    hasMore,
    setHasMore,
  ] =
    useState(true);

  const [
    loadMoreError,
    setLoadMoreError,
  ] =
    useState<
      string | null
    >(null);

  const [
    error,
    setError,
  ] =
    useState<
      string | null
    >(null);

  const [
    dataSource,
    setDataSource,
  ] =
    useState<MarketDataSource>(
      'LIVE',
    );

  const [
    lastUpdated,
    setLastUpdated,
  ] =
    useState('');

  useFocusEffect(
    useCallback(() => {
      loadMarket();
    }, []),
  );

  useEffect(() => {
    const normalizedSearch =
      search.trim();

    if (
      normalizedSearch.length <
      2
    ) {
      setSearchResults([]);
      setSearchLoading(false);
      return;
    }

    const timeout =
      setTimeout(
        async () => {
          try {
            setSearchLoading(true);

            const results =
              await searchMarketInstruments(
                normalizedSearch,
                10,
              );

            setSearchResults(
              results,
            );
          } catch (error) {
            console.error(
              'Search error:',
              error,
            );

            setSearchResults([]);
          } finally {
            setSearchLoading(false);
          }
        },
        400,
      );

    return () => {
      clearTimeout(timeout);
    };
  }, [search]);

  async function loadMarket() {
    try {
      setLoading(true);

      setError(null);

      setLoadMoreError(
        null,
      );

      const result =
        await getInstruments();

      setInstruments(
        result.instruments,
      );

      setCatalogOffset(
        result.processedCount,
      );

      setDataSource(
        result.source,
      );

      setLastUpdated(
        result.lastUpdated,
      );

      setHasMore(
        result.hasMore,
      );
    } catch (error) {
      console.error(
        'Market load error:',
        error,
      );

      setError(
        'Tirgus datus neizdevās ielādēt.',
      );
    } finally {
      setLoading(false);
    }
  }

  async function loadMore() {
    if (
      loadingMore ||
      !hasMore
    ) {
      return;
    }

    try {
      setLoadingMore(true);

      setLoadMoreError(
        null,
      );

      const result =
        await getMarketPage(
          catalogOffset,
          PAGE_SIZE,
        );

      setInstruments(
        (current) => {
          const map =
            new Map<
              string,
              Instrument
            >();

          current.forEach(
            (instrument) => {
              map.set(
                instrument.symbol,
                instrument,
              );
            },
          );

          result.instruments.forEach(
            (instrument) => {
              map.set(
                instrument.symbol,
                instrument,
              );
            },
          );

          return Array.from(
            map.values(),
          );
        },
      );

      setCatalogOffset(
        (current) =>
          current +
          result.processedCount,
      );

      setDataSource(
        result.source,
      );

      setLastUpdated(
        result.lastUpdated,
      );

      setHasMore(
        result.hasMore,
      );

      if (
        result.instruments
          .length === 0 &&
        result.hasMore
      ) {
        setLoadMoreError(
          'Šajā lapā nebija instrumentu ar pieejamu cenu. Vari mēģināt ielādēt nākamo lapu.',
        );
      }
    } catch (error) {
      console.error(
        'Load more error:',
        error,
      );

      setLoadMoreError(
        'Neizdevās ielādēt vairāk instrumentu.',
      );
    } finally {
      setLoadingMore(false);
    }
  }

  const isSearching =
    search.trim().length >= 2;

  const filteredInstruments =
    useMemo(() => {
      const source =
        isSearching
          ? searchResults
          : instruments;

      return source.filter(
        (instrument) =>
          filter ===
            'ALL' ||
          instrument.type ===
            filter,
      );
    }, [
      instruments,
      searchResults,
      isSearching,
      filter,
    ]);

  function formatUpdatedTime(
    value: string,
  ) {
    if (!value) {
      return '';
    }

    const date =
      new Date(value);

    if (
      Number.isNaN(
        date.getTime(),
      )
    ) {
      return '';
    }

    return date.toLocaleString(
      'lv-LV',
    );
  }

  if (loading) {
    return (
      <View
        style={
          styles.center
        }
      >
        <ActivityIndicator
          size="large"
          color="#7267D9"
        />

        <Text
          style={
            styles.loadingText
          }
        >
          Ielādē tirgus datus...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View
        style={
          styles.center
        }
      >
        <Text
          style={
            styles.errorTitle
          }
        >
          Neizdevās ielādēt tirgu
        </Text>

        <Text
          style={
            styles.errorText
          }
        >
          {error}
        </Text>

        <Pressable
          style={
            styles.retryButton
          }
          onPress={
            loadMarket
          }
        >
          <Text
            style={
              styles.retryButtonText
            }
          >
            Mēģināt vēlreiz
          </Text>
        </Pressable>
      </View>
    );
  }

  return (
    <SafeAreaView
      style={
        styles.page
      }
    >
      <View
        style={
          styles.phoneShell
        }
      >
        <View
          style={
            styles.header
          }
        >
          <Text
            style={
              styles.brand
            }
          >
            augt
          </Text>

          <Text
            style={
              styles.headerTitle
            }
          >
            Tirgus
          </Text>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={
            false
          }
          contentContainerStyle={
            styles.content
          }
        >
          <Text
            style={
              styles.title
            }
          >
            Ko vēlies izpētīt?
          </Text>

          <Text
            style={
              styles.subtitle
            }
          >
            Reāli dati, virtuāli
            darījumi.
          </Text>

          {dataSource ===
          'CACHE' ? (
            <View
              style={
                styles.offlineCard
              }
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
                Tiek rādītas
                pēdējās
                saglabātās tirgus
                cenas.
                {lastUpdated
                  ? ` Atjaunots ${formatUpdatedTime(
                      lastUpdated,
                    )}.`
                  : ''}
              </Text>
            </View>
          ) : (
            <View
              style={
                styles.liveRow
              }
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
              styles.searchBox
            }
          >
            <Text
              style={
                styles.searchIcon
              }
            >
              ⌕
            </Text>

            <TextInput
              style={
                styles.searchInput
              }
              placeholder="Meklēt akciju vai ETF"
              placeholderTextColor="#A6A4B0"
              value={search}
              onChangeText={
                setSearch
              }
              autoCapitalize="none"
              autoCorrect={false}
            />

            {searchLoading && (
              <ActivityIndicator
                size="small"
                color="#7267D9"
              />
            )}
          </View>

          <View
            style={
              styles.filterRow
            }
          >
            {FILTERS.map(
              (item) => {
                const active =
                  filter ===
                  item.key;

                return (
                  <Pressable
                    key={
                      item.key
                    }
                    style={[
                      styles.filterButton,

                      active &&
                        styles.filterButtonActive,
                    ]}
                    onPress={() =>
                      setFilter(
                        item.key,
                      )
                    }
                  >
                    <Text
                      style={[
                        styles.filterText,

                        active &&
                          styles.filterTextActive,
                      ]}
                    >
                      {
                        item.label
                      }
                    </Text>
                  </Pressable>
                );
              },
            )}
          </View>

          <View
            style={
              styles.sectionHeader
            }
          >
            <View>
              <Text
                style={
                  styles.sectionTitle
                }
              >
                {isSearching
                  ? 'Meklēšanas rezultāti'
                  : 'Instrumenti'}
              </Text>

              {isSearching && (
                <Text
                  style={
                    styles.searchHint
                  }
                >
                  Meklējam visā
                  instrumentu katalogā
                </Text>
              )}
            </View>

            <Text
              style={
                styles.resultCount
              }
            >
              {
                filteredInstruments.length
              }
            </Text>
          </View>

          {searchLoading &&
          isSearching &&
          filteredInstruments.length ===
            0 ? (
            <View
              style={
                styles.searchLoadingCard
              }
            >
              <ActivityIndicator
                size="small"
                color="#7267D9"
              />

              <Text
                style={
                  styles.searchLoadingText
                }
              >
                Meklē...
              </Text>
            </View>
          ) : null}

          {!searchLoading &&
            filteredInstruments.length ===
              0 && (
              <View
                style={
                  styles.emptyCard
                }
              >
                <Text
                  style={
                    styles.emptyTitle
                  }
                >
                  Nekas netika
                  atrasts
                </Text>

                <Text
                  style={
                    styles.emptyText
                  }
                >
                  {isSearching
                    ? 'Pamēģini citu uzņēmuma nosaukumu vai tickeri.'
                    : 'Pamēģini citu filtru.'}
                </Text>
              </View>
            )}

          {filteredInstruments.map(
            (instrument) => {
              const positive =
                instrument
                  .changePercent >=
                0;

              return (
                <Pressable
                  key={
                    instrument.symbol
                  }
                  style={
                    styles.instrumentRow
                  }
                  onPress={() =>
                    router.push({
                      pathname:
                        '/instrument/[symbol]',

                      params: {
                        symbol:
                          instrument.symbol,
                      },
                    })
                  }
                >
                  <View
                    style={
                      styles.instrumentLeft
                    }
                  >
                    <View
                      style={
                        styles.symbolBox
                      }
                    >
                      <Text
                        style={
                          styles.symbolLetter
                        }
                      >
                        {instrument.symbol.charAt(
                          0,
                        )}
                      </Text>
                    </View>

                    <View
                      style={
                        styles.instrumentInfo
                      }
                    >
                      <Text
                        style={
                          styles.instrumentSymbol
                        }
                      >
                        {
                          instrument.symbol
                        }
                      </Text>

                      <Text
                        numberOfLines={
                          1
                        }
                        style={
                          styles.instrumentName
                        }
                      >
                        {
                          instrument.name
                        }
                      </Text>

                      <Text
                        style={
                          styles.instrumentType
                        }
                      >
                        {instrument.type ===
                        'ETF'
                          ? 'ETF'
                          : 'Akcija'}
                      </Text>
                    </View>
                  </View>

                  <View
                    style={
                      styles.instrumentRight
                    }
                  >
                    <Text
                      style={
                        styles.price
                      }
                    >
                      {instrument.price.toFixed(
                        2,
                      )}{' '}
                      €
                    </Text>

                    <Text
                      style={[
                        styles.change,

                        positive
                          ? styles.positive
                          : styles.negative,
                      ]}
                    >
                      {positive
                        ? '+'
                        : ''}
                      {instrument.changePercent.toFixed(
                        2,
                      )}
                      %
                    </Text>
                  </View>
                </Pressable>
              );
            },
          )}

          {!isSearching &&
            loadMoreError && (
              <Text
                style={
                  styles.loadMoreError
                }
              >
                {loadMoreError}
              </Text>
            )}

          {!isSearching &&
            hasMore && (
              <Pressable
                style={
                  styles.loadMoreButton
                }
                onPress={
                  loadMore
                }
                disabled={
                  loadingMore
                }
              >
                {loadingMore ? (
                  <ActivityIndicator
                    size="small"
                    color="#584DBD"
                  />
                ) : (
                  <Text
                    style={
                      styles.loadMoreText
                    }
                  >
                    Ielādēt vēl
                  </Text>
                )}
              </Pressable>
            )}

          {!isSearching &&
            !hasMore &&
            instruments.length >
              0 && (
              <Text
                style={
                  styles.endText
                }
              >
                Visi pieejamie
                instrumenti ir
                ielādēti.
              </Text>
            )}
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles =
  StyleSheet.create({
    page: {
      flex: 1,
      backgroundColor:
        '#EFEFF4',
      alignItems: 'center',
    },

    phoneShell: {
      flex: 1,
      width: '100%',
      maxWidth: 430,
      backgroundColor:
        '#F7F7FB',
    },

    header: {
      height: 64,
      paddingHorizontal: 20,
      flexDirection: 'row',
      alignItems: 'center',
      borderBottomWidth: 1,
      borderBottomColor:
        '#E9E8EF',
    },

    brand: {
      color: '#222138',
      fontSize: 18,
      fontWeight: '700',
    },

    headerTitle: {
      position:
        'absolute',

      left: 0,
      right: 0,

      textAlign:
        'center',

      color:
        '#222138',

      fontSize: 15,

      fontWeight:
        '600',
    },

    content: {
      padding: 20,
      paddingBottom: 45,
    },

    title: {
      color:
        '#222138',

      fontSize:
        25,

      fontWeight:
        '700',
    },

    subtitle: {
      marginTop: 5,

      color:
        '#777584',

      fontSize:
        11,
    },

    liveRow: {
      marginTop: 14,

      flexDirection:
        'row',

      alignItems:
        'center',
    },

    liveDot: {
      width: 7,
      height: 7,

      borderRadius:
        4,

      backgroundColor:
        '#287A64',
    },

    liveText: {
      marginLeft: 6,

      color:
        '#777584',

      fontSize:
        9,
    },

    offlineCard: {
      marginTop:
        16,

      padding:
        14,

      borderRadius:
        14,

      backgroundColor:
        '#FFF4DF',
    },

    offlineTitle: {
      color:
        '#8D611B',

      fontSize:
        11,

      fontWeight:
        '700',
    },

    offlineText: {
      marginTop:
        4,

      color:
        '#8D611B',

      fontSize:
        9,

      lineHeight:
        14,
    },

    searchBox: {
      marginTop:
        18,

      height:
        50,

      paddingHorizontal:
        14,

      flexDirection:
        'row',

      alignItems:
        'center',

      borderRadius:
        14,

      backgroundColor:
        '#FFFFFF',
    },

    searchIcon: {
      marginRight:
        8,

      color:
        '#9997A6',

      fontSize:
        17,
    },

    searchInput: {
      flex:
        1,

      color:
        '#222138',

      fontSize:
        12,
    },

    filterRow: {
      marginTop:
        14,

      flexDirection:
        'row',

      gap:
        8,
    },

    filterButton: {
      paddingHorizontal:
        16,

      height:
        36,

      borderRadius:
        12,

      backgroundColor:
        '#FFFFFF',

      alignItems:
        'center',

      justifyContent:
        'center',
    },

    filterButtonActive: {
      backgroundColor:
        '#7267D9',
    },

    filterText: {
      color:
        '#6D6B7D',

      fontSize:
        10,

      fontWeight:
        '600',
    },

    filterTextActive: {
      color:
        '#FFFFFF',
    },

    sectionHeader: {
      marginTop:
        26,

      marginBottom:
        8,

      flexDirection:
        'row',

      alignItems:
        'center',

      justifyContent:
        'space-between',
    },

    sectionTitle: {
      color:
        '#222138',

      fontSize:
        17,

      fontWeight:
        '700',
    },

    searchHint: {
      marginTop:
        3,

      color:
        '#9997A6',

      fontSize:
        8,
    },

    resultCount: {
      color:
        '#584DBD',

      fontSize:
        10,

      fontWeight:
        '700',
    },

    instrumentRow: {
      minHeight:
        78,

      flexDirection:
        'row',

      alignItems:
        'center',

      justifyContent:
        'space-between',

      borderBottomWidth:
        1,

      borderBottomColor:
        '#E9E8EF',
    },

    instrumentLeft: {
      flex:
        1,

      flexDirection:
        'row',

      alignItems:
        'center',

      paddingRight:
        12,
    },

    symbolBox: {
      width:
        44,

      height:
        44,

      borderRadius:
        13,

      backgroundColor:
        '#242342',

      alignItems:
        'center',

      justifyContent:
        'center',
    },

    symbolLetter: {
      color:
        '#FFFFFF',

      fontSize:
        15,

      fontWeight:
        '700',
    },

    instrumentInfo: {
      flex:
        1,

      marginLeft:
        12,
    },

    instrumentSymbol: {
      color:
        '#222138',

      fontSize:
        13,

      fontWeight:
        '700',
    },

    instrumentName: {
      marginTop:
        3,

      color:
        '#6D6B7D',

      fontSize:
        9,
    },

    instrumentType: {
      marginTop:
        3,

      color:
        '#9997A6',

      fontSize:
        8,
    },

    instrumentRight: {
      alignItems:
        'flex-end',
    },

    price: {
      color:
        '#222138',

      fontSize:
        13,

      fontWeight:
        '700',
    },

    change: {
      marginTop:
        4,

      fontSize:
        9,

      fontWeight:
        '700',
    },

    positive: {
      color:
        '#287A64',
    },

    negative: {
      color:
        '#B64C5A',
    },

    emptyCard: {
      marginTop:
        10,

      padding:
        18,

      borderRadius:
        16,

      backgroundColor:
        '#FFFFFF',

      alignItems:
        'center',
    },

    emptyTitle: {
      color:
        '#222138',

      fontSize:
        13,

      fontWeight:
        '700',
    },

    emptyText: {
      marginTop:
        5,

      color:
        '#6D6B7D',

      fontSize:
        10,

      textAlign:
        'center',
    },

    searchLoadingCard: {
      marginTop:
        10,

      height:
        70,

      borderRadius:
        16,

      backgroundColor:
        '#FFFFFF',

      flexDirection:
        'row',

      alignItems:
        'center',

      justifyContent:
        'center',
    },

    searchLoadingText: {
      marginLeft:
        8,

      color:
        '#6D6B7D',

      fontSize:
        10,
    },

    loadMoreButton: {
      marginTop:
        20,

      height:
        46,

      borderRadius:
        14,

      borderWidth:
        1,

      borderColor:
        '#7267D9',

      alignItems:
        'center',

      justifyContent:
        'center',

      backgroundColor:
        '#FFFFFF',
    },

    loadMoreText: {
      color:
        '#584DBD',

      fontSize:
        11,

      fontWeight:
        '700',
    },

    loadMoreError: {
      marginTop:
        14,

      color:
        '#B64C5A',

      fontSize:
        10,

      lineHeight:
        15,

      textAlign:
        'center',
    },

    endText: {
      marginTop:
        20,

      color:
        '#9997A6',

      fontSize:
        9,

      textAlign:
        'center',
    },

    center: {
      flex:
        1,

      alignItems:
        'center',

      justifyContent:
        'center',

      backgroundColor:
        '#F7F7FB',

      padding:
        20,
    },

    loadingText: {
      marginTop:
        10,

      color:
        '#6D6B7D',

      fontSize:
        12,
    },

    errorTitle: {
      color:
        '#222138',

      fontSize:
        17,

      fontWeight:
        '700',
    },

    errorText: {
      marginTop:
        6,

      color:
        '#B64C5A',

      fontSize:
        12,
    },

    retryButton: {
      marginTop:
        16,

      height:
        44,

      paddingHorizontal:
        20,

      borderRadius:
        12,

      backgroundColor:
        '#7267D9',

      justifyContent:
        'center',
    },

    retryButtonText: {
      color:
        '#FFFFFF',

      fontSize:
        12,

      fontWeight:
        '700',
    },
  });