import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  getInstruments,
  Instrument,
  MarketDataSource,
} from '../../services/api';

export default function InstrumentDetailsScreen() {
  const { symbol } = useLocalSearchParams<{
    symbol: string;
  }>();

  const [instrument, setInstrument] =
    useState<Instrument | null>(null);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState<string | null>(null);

  const [dataSource, setDataSource] =
    useState<MarketDataSource>('LIVE');

  const [lastUpdated, setLastUpdated] =
    useState<string | null>(null);

  useEffect(() => {
    loadInstrument();
  }, [symbol]);

  async function loadInstrument() {
    try {
      setLoading(true);
      setError(null);

      const result =
        await getInstruments();

      const found =
        result.instruments.find(
          (item) =>
            item.symbol === symbol,
        );

      setInstrument(found ?? null);

      setDataSource(
        result.source,
      );

      setLastUpdated(
        result.lastUpdated,
      );
    } catch {
      setError(
        'Instrumentu neizdevās ielādēt.',
      );
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator
          size="large"
          color="#7267D9"
        />

        <Text style={styles.loadingText}>
          Ielādē instrumentu...
        </Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>
          Neizdevās ielādēt instrumentu
        </Text>

        <Text style={styles.errorText}>
          {error}
        </Text>

        <Pressable
          style={styles.retryButton}
          onPress={loadInstrument}
        >
          <Text style={styles.retryButtonText}>
            Mēģināt vēlreiz
          </Text>
        </Pressable>
      </View>
    );
  }

  if (!instrument) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>
          Instruments nav atrasts
        </Text>

        <Pressable
          style={styles.retryButton}
          onPress={() => router.back()}
        >
          <Text style={styles.retryButtonText}>
            Atpakaļ
          </Text>
        </Pressable>
      </View>
    );
  }

  const isPositive =
    instrument.changePercent >= 0;

  return (
    <SafeAreaView style={styles.page}>
      <View style={styles.phoneShell}>
        <View style={styles.header}>
          <Pressable
            onPress={() => router.back()}
            style={styles.backButton}
          >
            <Text style={styles.backText}>
              ←
            </Text>
          </Pressable>

          <Text style={styles.headerTitle}>
            Instrumenta detaļas
          </Text>
        </View>

        <View style={styles.content}>
          {dataSource === 'CACHE' && (
            <View style={styles.offlineBox}>
              <Text
                style={styles.offlineTitle}
              >
                Offline dati
              </Text>

              <Text
                style={styles.offlineText}
              >
                Tiek izmantota pēdējā
                saglabātā tirgus cena.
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

          <View style={styles.instrumentHeader}>
            <View style={styles.symbolBox}>
              <Text style={styles.symbolLetter}>
                {instrument.symbol.charAt(0)}
              </Text>
            </View>

            <View style={styles.instrumentInfo}>
              <Text style={styles.symbol}>
                {instrument.symbol}
              </Text>

              <Text style={styles.name}>
                {instrument.name}
              </Text>

              <Text style={styles.type}>
                {instrument.type === 'ETF'
                  ? 'ETF'
                  : 'Akcija'}
              </Text>
            </View>
          </View>

          <View style={styles.priceSection}>
            <Text style={styles.price}>
              {instrument.price.toFixed(2)} €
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
              {instrument.changePercent.toFixed(
                2,
              )}
              %
            </Text>

            <Text style={styles.updatedText}>
              {dataSource === 'LIVE'
                ? 'Cena atjaunota nesen'
                : 'Pēdējā saglabātā cena'}
            </Text>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.cardEyebrow}>
              KO TU PĒRC?
            </Text>

            <Text style={styles.cardTitle}>
              {instrument.type === 'ETF'
                ? 'ETF daļu'
                : 'Uzņēmuma akciju'}
            </Text>

            <Text style={styles.cardText}>
              {instrument.type === 'ETF'
                ? 'ETF ļauj ar vienu instrumentu ieguldīt vairākos uzņēmumos vai tirgos.'
                : 'Akcija ir neliela īpašumtiesību daļa uzņēmumā. Tās vērtība var pieaugt vai samazināties.'}
            </Text>
          </View>

          <View style={styles.learningCard}>
            <Text style={styles.learningEyebrow}>
              MĀCĪBU ATZIŅA
            </Text>

            <Text style={styles.learningTitle}>
              Cena nav garantēta
            </Text>

            <Text style={styles.learningText}>
              Tirgus cenas mainās. Tāpēc
              investīcijas vērtība laika gaitā
              var gan pieaugt, gan samazināties.
            </Text>
          </View>

          <Pressable
            style={styles.buyButton}
            onPress={() =>
              router.push({
                pathname:
                  '/trade/[symbol]',
                params: {
                  symbol:
                    instrument.symbol,
                },
              })
            }
          >
            <Text
              style={styles.buyButtonText}
            >
              Pirkt
            </Text>
          </Pressable>

          <Text style={styles.disclaimer}>
            Reāla nauda netiek izmantota
          </Text>
        </View>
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
    flexDirection: 'row',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E9E8EF',
    paddingHorizontal: 16,
  },

  backButton: {
    width: 44,
    height: 44,
    justifyContent: 'center',
  },

  backText: {
    fontSize: 24,
    color: '#222138',
  },

  headerTitle: {
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    fontSize: 15,
    fontWeight: '600',
    color: '#222138',
  },

  content: {
    flex: 1,
    padding: 20,
  },

  offlineBox: {
    marginBottom: 18,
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

  instrumentHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  symbolBox: {
    width: 58,
    height: 58,
    borderRadius: 16,
    backgroundColor: '#242342',
    alignItems: 'center',
    justifyContent: 'center',
  },

  symbolLetter: {
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '700',
  },

  instrumentInfo: {
    marginLeft: 14,
  },

  symbol: {
    color: '#222138',
    fontSize: 20,
    fontWeight: '700',
  },

  name: {
    marginTop: 2,
    color: '#6D6B7D',
    fontSize: 13,
  },

  type: {
    marginTop: 4,
    color: '#9997A6',
    fontSize: 10,
  },

  priceSection: {
    marginTop: 28,
  },

  price: {
    color: '#222138',
    fontSize: 36,
    fontWeight: '700',
  },

  change: {
    marginTop: 5,
    fontSize: 13,
    fontWeight: '700',
  },

  positive: {
    color: '#287A64',
  },

  negative: {
    color: '#B64C5A',
  },

  updatedText: {
    marginTop: 6,
    color: '#9997A6',
    fontSize: 10,
  },

  infoCard: {
    marginTop: 28,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 18,
  },

  cardEyebrow: {
    color: '#9997A6',
    fontSize: 9,
    fontWeight: '700',
  },

  cardTitle: {
    marginTop: 7,
    color: '#222138',
    fontSize: 16,
    fontWeight: '700',
  },

  cardText: {
    marginTop: 7,
    color: '#6D6B7D',
    fontSize: 12,
    lineHeight: 18,
  },

  learningCard: {
    marginTop: 16,
    backgroundColor: '#EEECFF',
    borderRadius: 18,
    padding: 18,
  },

  learningEyebrow: {
    color: '#584DBD',
    fontSize: 9,
    fontWeight: '700',
  },

  learningTitle: {
    marginTop: 7,
    color: '#222138',
    fontSize: 15,
    fontWeight: '700',
  },

  learningText: {
    marginTop: 6,
    color: '#6D6B7D',
    fontSize: 11,
    lineHeight: 17,
  },

  buyButton: {
    marginTop: 'auto',
    height: 52,
    borderRadius: 15,
    backgroundColor: '#7267D9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  buyButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },

  disclaimer: {
    marginTop: 10,
    textAlign: 'center',
    color: '#6D6B7D',
    fontSize: 11,
  },

  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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