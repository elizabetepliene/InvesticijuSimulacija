import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

import {
  ActivityIndicator,
  Alert,
  Pressable,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import PortfolioChart from '../../components/PortfolioChart';

import {
  getPortfolio,
  getPortfolioHistory,
  PortfolioHistoryPoint,
  PortfolioResponse,
  resetPortfolio,
} from '../../services/api';

export default function PortfolioScreen() {
  const [portfolio, setPortfolio] =
    useState<PortfolioResponse | null>(null);

  const [history, setHistory] =
    useState<PortfolioHistoryPoint[]>([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadPortfolio();
    }, []),
  );

  async function loadPortfolio() {
    try {
      setLoading(true);
      setError(null);

      const portfolioData =
        await getPortfolio();

      const historyData =
        await getPortfolioHistory();

      setPortfolio(portfolioData);
      setHistory(historyData);
    } catch (error) {
      console.error(
        'Portfolio load error:',
        error,
      );

      setError(
        'Portfeli neizdevās ielādēt.',
      );
    } finally {
      setLoading(false);
    }
  }

async function performReset() {
  try {
    await resetPortfolio();
    await loadPortfolio();

    if (Platform.OS === 'web') {
      window.alert(
        'Portfelis atiestatīts. Virtuālais kapitāls ir 10 000 €.',
      );
    } else {
      Alert.alert(
        'Portfelis atiestatīts',
        'Virtuālais kapitāls ir atjaunots uz 10 000 €.',
      );
    }
  } catch (error) {
    console.error(
      'Portfolio reset error:',
      error,
    );

    if (Platform.OS === 'web') {
      window.alert(
        'Portfeli neizdevās atiestatīt.',
      );
    } else {
      Alert.alert(
        'Kļūda',
        'Portfeli neizdevās atiestatīt.',
      );
    }
  }
}

function handleResetPortfolio() {
  if (Platform.OS === 'web') {
    const confirmed =
      window.confirm(
        'Sākt no jauna?\n\nTiks izdzēstas visas pozīcijas, darījumu vēsture un portfeļa grafika dati. Virtuālais kapitāls tiks atjaunots uz 10 000 €.',
      );

    if (confirmed) {
      void performReset();
    }

    return;
  }

  Alert.alert(
    'Sākt no jauna?',
    'Tiks izdzēstas visas pozīcijas, darījumu vēsture un portfeļa grafika dati. Virtuālais kapitāls tiks atjaunots uz 10 000 €.',
    [
      {
        text: 'Atcelt',
        style: 'cancel',
      },
      {
        text: 'Atiestatīt',
        style: 'destructive',
        onPress: () => {
          void performReset();
        },
      },
    ],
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
          Ielādē portfeli...
        </Text>
      </View>
    );
  }

  if (error || !portfolio) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>
          Neizdevās ielādēt portfeli
        </Text>

        <Text style={styles.errorText}>
          {error}
        </Text>

        <Pressable
          style={styles.retryButton}
          onPress={loadPortfolio}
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

  const isPositive =
    portfolio.totalProfitLoss >= 0;

  const hasPositions =
    portfolio.positions.length > 0;

  return (
    <SafeAreaView style={styles.page}>
      <View style={styles.phoneShell}>
        <View style={styles.header}>
          <Text style={styles.brand}>
            augt
          </Text>

          <Text style={styles.headerTitle}>
            Portfelis
          </Text>

          <Pressable
            style={
              styles.historyHeaderButton
            }
            onPress={() =>
              router.push('/history')
            }
          >
            <Text
              style={
                styles.historyHeaderText
              }
            >
              Vēsture
            </Text>
          </Pressable>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={
            false
          }
          contentContainerStyle={
            styles.content
          }
        >
          <Text style={styles.eyebrow}>
            TAVA PORTFEĻA VĒRTĪBA
          </Text>

          <Text style={styles.totalValue}>
            {portfolio.totalValue.toFixed(
              2,
            )}{' '}
            €
          </Text>

          <View style={styles.pnlRow}>
            <View
              style={[
                styles.pnlBadge,

                isPositive
                  ? styles.positiveBadge
                  : styles.negativeBadge,
              ]}
            >
              <Text
                style={[
                  styles.pnlBadgeText,

                  isPositive
                    ? styles.positiveText
                    : styles.negativeText,
                ]}
              >
                {isPositive ? '+' : ''}
                {portfolio.totalProfitLoss.toFixed(
                  2,
                )}{' '}
                €
              </Text>
            </View>

            <Text
              style={[
                styles.pnlPercent,

                isPositive
                  ? styles.positiveText
                  : styles.negativeText,
              ]}
            >
              {isPositive ? '+' : ''}
              {portfolio.totalProfitLossPercent.toFixed(
                2,
              )}
              %
            </Text>
          </View>

          <View
            style={styles.summaryGrid}
          >
            <View
              style={styles.summaryCard}
            >
              <Text
                style={
                  styles.summaryLabel
                }
              >
                Pieejamā nauda
              </Text>

              <Text
                style={
                  styles.summaryValue
                }
              >
                {portfolio.cash.toFixed(
                  2,
                )}{' '}
                €
              </Text>
            </View>

            <View
              style={styles.summaryCard}
            >
              <Text
                style={
                  styles.summaryLabel
                }
              >
                Ieguldīts
              </Text>

              <Text
                style={
                  styles.summaryValue
                }
              >
                {portfolio.investedValue.toFixed(
                  2,
                )}{' '}
                €
              </Text>
            </View>
          </View>

          <PortfolioChart
            data={history}
          />

          {hasPositions && (
            <View
              style={styles.riskCard}
            >
              <View
                style={
                  styles.riskHeader
                }
              >
                <View>
                  <Text
                    style={
                      styles.riskLabel
                    }
                  >
                    PORTFEĻA RISKS
                  </Text>

                  <Text
                    style={
                      styles.riskTitle
                    }
                  >
                    {portfolio.riskLevel ===
                    'HIGH'
                      ? 'Augsta koncentrācija'
                      : 'Sabalansēta koncentrācija'}
                  </Text>
                </View>

                <View
                  style={[
                    styles.riskBadge,

                    portfolio.riskLevel ===
                    'HIGH'
                      ? styles.highRiskBadge
                      : styles.normalRiskBadge,
                  ]}
                >
                  <Text
                    style={[
                      styles.riskBadgeText,

                      portfolio.riskLevel ===
                      'HIGH'
                        ? styles.highRiskText
                        : styles.normalRiskText,
                    ]}
                  >
                    {portfolio.riskLevel ===
                    'HIGH'
                      ? 'Augsts'
                      : 'Normāls'}
                  </Text>
                </View>
              </View>

              <Text
                style={styles.riskText}
              >
                Lielākā viena
                instrumenta koncentrācija
                tavā investētajā portfelī
                ir{' '}
                {portfolio.highestConcentration.toFixed(
                  1,
                )}
                %.
              </Text>

              {portfolio.riskLevel ===
                'HIGH' && (
                <Text
                  style={
                    styles.riskHint
                  }
                >
                  Liela portfeļa daļa
                  vienā instrumentā
                  palielina koncentrācijas
                  risku. Diversifikācija
                  var palīdzēt šo risku
                  samazināt.
                </Text>
              )}
            </View>
          )}

          <View
            style={styles.sectionHeader}
          >
            <Text
              style={
                styles.sectionTitle
              }
            >
              Tavas pozīcijas
            </Text>

            <Text
              style={
                styles.sectionCount
              }
            >
              {
                portfolio.positions
                  .length
              }
            </Text>
          </View>

          {!hasPositions ? (
            <View
              style={styles.emptyCard}
            >
              <View
                style={
                  styles.emptyIcon
                }
              >
                <Text
                  style={
                    styles.emptyIconText
                  }
                >
                  +
                </Text>
              </View>

              <Text
                style={
                  styles.emptyTitle
                }
              >
                Portfelis vēl ir tukšs
              </Text>

              <Text
                style={
                  styles.emptyText
                }
              >
                Atver Tirgus sadaļu un
                izmēģini savu pirmo
                virtuālo ieguldījumu.
              </Text>

              <Pressable
                style={
                  styles.marketButton
                }
                onPress={() =>
                  router.push(
                    '/market',
                  )
                }
              >
                <Text
                  style={
                    styles.marketButtonText
                  }
                >
                  Atvērt Tirgus sadaļu
                </Text>
              </Pressable>
            </View>
          ) : (
            portfolio.positions.map(
              (position) => {
                const positionPositive =
                  position.profitLoss >=
                  0;

                return (
                  <View
                    key={
                      position.symbol
                    }
                    style={
                      styles.positionCard
                    }
                  >
                    <View
                      style={
                        styles.positionTop
                      }
                    >
                      <View
                        style={
                          styles.positionIdentity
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
                            {position.symbol.charAt(
                              0,
                            )}
                          </Text>
                        </View>

                        <View
                          style={
                            styles.positionTitleBlock
                          }
                        >
                          <Text
                            style={
                              styles.symbol
                            }
                          >
                            {
                              position.symbol
                            }
                          </Text>

                          <Text
                            style={
                              styles.quantity
                            }
                          >
                            {
                              position.quantity
                            }{' '}
                            {position.quantity ===
                            1
                              ? 'vienība'
                              : 'vienības'}
                          </Text>
                        </View>
                      </View>

                      <View
                        style={
                          styles.positionValueBlock
                        }
                      >
                        <Text
                          style={
                            styles.positionValue
                          }
                        >
                          {position.marketValue.toFixed(
                            2,
                          )}{' '}
                          €
                        </Text>

                        <Text
                          style={[
                            styles.positionPnl,

                            positionPositive
                              ? styles.positiveText
                              : styles.negativeText,
                          ]}
                        >
                          {positionPositive
                            ? '+'
                            : ''}
                          {position.profitLoss.toFixed(
                            2,
                          )}{' '}
                          €
                        </Text>
                      </View>
                    </View>

                    <View
                      style={
                        styles.positionDivider
                      }
                    />

                    <View
                      style={
                        styles.detailRow
                      }
                    >
                      <Text
                        style={
                          styles.detailLabel
                        }
                      >
                        Vidējā pirkuma cena
                      </Text>

                      <Text
                        style={
                          styles.detailValue
                        }
                      >
                        {position.averagePurchasePrice.toFixed(
                          2,
                        )}{' '}
                        €
                      </Text>
                    </View>

                    <View
                      style={
                        styles.detailRow
                      }
                    >
                      <Text
                        style={
                          styles.detailLabel
                        }
                      >
                        Pašreizējā cena
                      </Text>

                      <Text
                        style={
                          styles.detailValue
                        }
                      >
                        {position.currentPrice.toFixed(
                          2,
                        )}{' '}
                        €
                      </Text>
                    </View>

                    <View
                      style={
                        styles.detailRow
                      }
                    >
                      <Text
                        style={
                          styles.detailLabel
                        }
                      >
                        P/L
                      </Text>

                      <Text
                        style={[
                          styles.detailValue,

                          positionPositive
                            ? styles.positiveText
                            : styles.negativeText,
                        ]}
                      >
                        {positionPositive
                          ? '+'
                          : ''}
                        {position.profitLossPercent.toFixed(
                          2,
                        )}
                        %
                      </Text>
                    </View>

                    <View
                      style={
                        styles.detailRow
                      }
                    >
                      <Text
                        style={
                          styles.detailLabel
                        }
                      >
                        Portfeļa
                        koncentrācija
                      </Text>

                      <Text
                        style={
                          styles.detailValue
                        }
                      >
                        {position.concentrationPercent.toFixed(
                          1,
                        )}
                        %
                      </Text>
                    </View>

                    <Pressable
                      style={
                        styles.sellButton
                      }
                      onPress={() =>
                        router.push({
                          pathname:
                            '/trade/sell',
                          params: {
                            symbol:
                              position.symbol,

                            quantity:
                              position.quantity.toString(),

                            price:
                              position.currentPrice.toString(),

                            averagePurchasePrice:
                              position.averagePurchasePrice.toString(),
                          },
                        })
                      }
                    >
                      <Text
                        style={
                          styles.sellButtonText
                        }
                      >
                        Pārdot
                      </Text>
                    </Pressable>
                  </View>
                );
              },
            )
          )}

          <Pressable
            style={
              styles.historyButton
            }
            onPress={() =>
              router.push('/history')
            }
          >
            <View>
              <Text
                style={
                  styles.historyButtonTitle
                }
              >
                Darījumu vēsture
              </Text>

              <Text
                style={
                  styles.historyButtonText
                }
              >
                Apskati savus BUY un
                SELL darījumus
              </Text>
            </View>

            <Text
              style={
                styles.historyArrow
              }
            >
              ›
            </Text>
          </Pressable>

          <View
            style={styles.infoCard}
          >
            <Text
              style={styles.infoTitle}
            >
              Mācību simulācija
            </Text>

            <Text
              style={styles.infoText}
            >
              Portfelī izmantota tikai
              virtuāla nauda. Tirgus
              cenas var būt aktuālas vai
              pēdējās ierīcē
              saglabātās cenas, ja
              serveris nav pieejams.
            </Text>
          </View>

          <Pressable
            style={styles.resetButton}
            onPress={
              handleResetPortfolio
            }
          >
            <Text
              style={
                styles.resetButtonText
              }
            >
              Atiestatīt portfeli
            </Text>
          </Pressable>

          <Text
            style={styles.resetHint}
          >
            Tiks dzēstas pozīcijas,
            darījumu vēsture un grafika
            dati.
          </Text>
        </ScrollView>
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

  historyHeaderButton: {
    marginLeft: 'auto',
    minHeight: 40,
    justifyContent: 'center',
  },

  historyHeaderText: {
    color: '#584DBD',
    fontSize: 11,
    fontWeight: '700',
  },

  content: {
    padding: 20,
    paddingBottom: 45,
  },

  eyebrow: {
    color: '#9997A6',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.6,
  },

  totalValue: {
    marginTop: 7,
    color: '#222138',
    fontSize: 34,
    fontWeight: '700',
  },

  pnlRow: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },

  pnlBadge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 9,
  },

  positiveBadge: {
    backgroundColor: '#E5F4EE',
  },

  negativeBadge: {
    backgroundColor: '#FBECEF',
  },

  pnlBadgeText: {
    fontSize: 11,
    fontWeight: '700',
  },

  pnlPercent: {
    marginLeft: 9,
    fontSize: 12,
    fontWeight: '700',
  },

  positiveText: {
    color: '#287A64',
  },

  negativeText: {
    color: '#B64C5A',
  },

  summaryGrid: {
    marginTop: 22,
    flexDirection: 'row',
    gap: 12,
  },

  summaryCard: {
    flex: 1,
    minHeight: 88,
    borderRadius: 17,
    backgroundColor: '#FFFFFF',
    padding: 15,
    justifyContent: 'center',
  },

  summaryLabel: {
    color: '#9997A6',
    fontSize: 10,
  },

  summaryValue: {
    marginTop: 7,
    color: '#222138',
    fontSize: 17,
    fontWeight: '700',
  },

  riskCard: {
    marginTop: 18,
    padding: 17,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
  },

  riskHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent:
      'space-between',
  },

  riskLabel: {
    color: '#9997A6',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  riskTitle: {
    marginTop: 5,
    color: '#222138',
    fontSize: 14,
    fontWeight: '700',
  },

  riskBadge: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 9,
  },

  highRiskBadge: {
    backgroundColor: '#FBECEF',
  },

  normalRiskBadge: {
    backgroundColor: '#E5F4EE',
  },

  riskBadgeText: {
    fontSize: 9,
    fontWeight: '700',
  },

  highRiskText: {
    color: '#B64C5A',
  },

  normalRiskText: {
    color: '#287A64',
  },

  riskText: {
    marginTop: 12,
    color: '#6D6B7D',
    fontSize: 11,
    lineHeight: 17,
  },

  riskHint: {
    marginTop: 8,
    color: '#B64C5A',
    fontSize: 10,
    lineHeight: 16,
  },

  sectionHeader: {
    marginTop: 28,
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent:
      'space-between',
    alignItems: 'center',
  },

  sectionTitle: {
    color: '#222138',
    fontSize: 18,
    fontWeight: '700',
  },

  sectionCount: {
    color: '#584DBD',
    fontSize: 11,
    fontWeight: '700',
  },

  emptyCard: {
    padding: 22,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
  },

  emptyIcon: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#EEECFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  emptyIconText: {
    color: '#584DBD',
    fontSize: 22,
    fontWeight: '600',
  },

  emptyTitle: {
    marginTop: 13,
    color: '#222138',
    fontSize: 15,
    fontWeight: '700',
  },

  emptyText: {
    marginTop: 6,
    color: '#6D6B7D',
    fontSize: 11,
    lineHeight: 17,
    textAlign: 'center',
  },

  marketButton: {
    marginTop: 15,
    height: 42,
    paddingHorizontal: 18,
    borderRadius: 12,
    backgroundColor: '#7267D9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  marketButtonText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },

  positionCard: {
    marginBottom: 12,
    padding: 17,
    borderRadius: 19,
    backgroundColor: '#FFFFFF',
  },

  positionTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent:
      'space-between',
  },

  positionIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  symbolBox: {
    width: 44,
    height: 44,
    borderRadius: 13,
    backgroundColor: '#242342',
    alignItems: 'center',
    justifyContent: 'center',
  },

  symbolLetter: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },

  positionTitleBlock: {
    marginLeft: 11,
  },

  symbol: {
    color: '#222138',
    fontSize: 15,
    fontWeight: '700',
  },

  quantity: {
    marginTop: 3,
    color: '#6D6B7D',
    fontSize: 10,
  },

  positionValueBlock: {
    alignItems: 'flex-end',
  },

  positionValue: {
    color: '#222138',
    fontSize: 15,
    fontWeight: '700',
  },

  positionPnl: {
    marginTop: 3,
    fontSize: 10,
    fontWeight: '700',
  },

  positionDivider: {
    marginVertical: 15,
    height: 1,
    backgroundColor: '#E9E8EF',
  },

  detailRow: {
    marginTop: 8,
    flexDirection: 'row',
    justifyContent:
      'space-between',
  },

  detailLabel: {
    color: '#9997A6',
    fontSize: 10,
  },

  detailValue: {
    color: '#222138',
    fontSize: 10,
    fontWeight: '600',
  },

  sellButton: {
    marginTop: 16,
    height: 42,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#7267D9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  sellButtonText: {
    color: '#584DBD',
    fontSize: 11,
    fontWeight: '700',
  },

  historyButton: {
    marginTop: 18,
    minHeight: 76,
    padding: 17,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent:
      'space-between',
  },

  historyButtonTitle: {
    color: '#222138',
    fontSize: 14,
    fontWeight: '700',
  },

  historyButtonText: {
    marginTop: 4,
    color: '#6D6B7D',
    fontSize: 10,
  },

  historyArrow: {
    color: '#584DBD',
    fontSize: 26,
  },

  infoCard: {
    marginTop: 18,
    padding: 16,
    borderRadius: 17,
    backgroundColor: '#EEECFF',
  },

  infoTitle: {
    color: '#584DBD',
    fontSize: 12,
    fontWeight: '700',
  },

  infoText: {
    marginTop: 5,
    color: '#6D6B7D',
    fontSize: 11,
    lineHeight: 17,
  },

  resetButton: {
    marginTop: 22,
    height: 46,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#B64C5A',
    alignItems: 'center',
    justifyContent: 'center',
  },

  resetButtonText: {
    color: '#B64C5A',
    fontSize: 11,
    fontWeight: '700',
  },

  resetHint: {
    marginTop: 7,
    color: '#9997A6',
    fontSize: 9,
    textAlign: 'center',
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7F7FB',
    padding: 20,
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
    marginTop: 6,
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