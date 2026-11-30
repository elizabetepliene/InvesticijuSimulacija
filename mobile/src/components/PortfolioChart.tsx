import { useMemo, useState } from 'react';

import {
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import Svg, {
  Circle,
  Line,
  Polyline,
} from 'react-native-svg';

import type {
  PortfolioHistoryPoint,
} from '../services/api';

type PortfolioChartProps = {
  data: PortfolioHistoryPoint[];
};

type ChartPeriod =
  | '1D'
  | '1W'
  | '1M'
  | 'ALL';

const PERIODS: ChartPeriod[] = [
  '1D',
  '1W',
  '1M',
  'ALL',
];

const CHART_WIDTH = 340;
const CHART_HEIGHT = 150;
const PADDING = 12;

export default function PortfolioChart({
  data,
}: PortfolioChartProps) {
  const [period, setPeriod] =
    useState<ChartPeriod>('ALL');

  const filteredData = useMemo(() => {
    if (period === 'ALL') {
      return data;
    }

    const now = Date.now();

    let periodMs = 0;

    if (period === '1D') {
      periodMs =
        24 * 60 * 60 * 1000;
    }

    if (period === '1W') {
      periodMs =
        7 * 24 * 60 * 60 * 1000;
    }

    if (period === '1M') {
      periodMs =
        30 * 24 * 60 * 60 * 1000;
    }

    return data.filter(
      (point) =>
        now -
          new Date(
            point.createdAt,
          ).getTime() <=
        periodMs,
    );
  }, [data, period]);

  return (
    <View style={styles.card}>
      <View style={styles.titleRow}>
        <View>
          <Text style={styles.label}>
            PORTFEĻA VĒRTĪBAS VĒSTURE
          </Text>

          <Text style={styles.title}>
            Vērtība laikā
          </Text>
        </View>

        <Text style={styles.pointCount}>
          {filteredData.length}{' '}
          punkti
        </Text>
      </View>

      <View style={styles.periodRow}>
        {PERIODS.map(
          (item) => {
            const active =
              period === item;

            return (
              <Pressable
                key={item}
                style={[
                  styles.periodButton,
                  active &&
                    styles.periodButtonActive,
                ]}
                onPress={() =>
                  setPeriod(item)
                }
              >
                <Text
                  style={[
                    styles.periodText,
                    active &&
                      styles.periodTextActive,
                  ]}
                >
                  {item}
                </Text>
              </Pressable>
            );
          },
        )}
      </View>

      <ChartContent
        data={filteredData}
      />
    </View>
  );
}

function ChartContent({
  data,
}: {
  data: PortfolioHistoryPoint[];
}) {
  if (data.length < 2) {
    return (
      <View style={styles.empty}>
        <Text
          style={styles.emptyTitle}
        >
          Portfeļa vēsture vēl veidojas
        </Text>

        <Text
          style={styles.emptyText}
        >
          Šim periodam nepieciešami
          vismaz divi saglabāti portfeļa
          vērtības punkti.
        </Text>
      </View>
    );
  }

  const values = data.map(
    (point) => point.totalValue,
  );

  const minValue =
    Math.min(...values);

  const maxValue =
    Math.max(...values);

  const range =
    maxValue - minValue || 1;

  const usableWidth =
    CHART_WIDTH -
    PADDING * 2;

  const usableHeight =
    CHART_HEIGHT -
    PADDING * 2;

  const points =
    data.map(
      (point, index) => {
        const x =
          PADDING +
          (
            index /
            (data.length - 1)
          ) *
            usableWidth;

        const normalized =
          (
            point.totalValue -
            minValue
          ) / range;

        const y =
          PADDING +
          usableHeight -
          normalized *
            usableHeight;

        return {
          x,
          y,
        };
      },
    );

  const polylinePoints =
    points
      .map(
        (point) =>
          `${point.x},${point.y}`,
      )
      .join(' ');

  const first =
    data[0].totalValue;

  const last =
    data[
      data.length - 1
    ].totalValue;

  const difference =
    last - first;

  const differencePercent =
    first === 0
      ? 0
      : (
          difference /
          first
        ) * 100;

  const isPositive =
    difference >= 0;

  const firstDate =
    new Date(
      data[0].createdAt,
    );

  const lastDate =
    new Date(
      data[
        data.length - 1
      ].createdAt,
    );

  return (
    <>
      <View style={styles.valueRow}>
        <View>
          <Text
            style={
              styles.currentLabel
            }
          >
            Pašreizējā vērtība
          </Text>

          <Text
            style={
              styles.currentValue
            }
          >
            {last.toFixed(2)} €
          </Text>
        </View>

        <View
          style={[
            styles.changeBadge,
            isPositive
              ? styles.positiveBadge
              : styles.negativeBadge,
          ]}
        >
          <Text
            style={[
              styles.changeText,
              isPositive
                ? styles.positiveText
                : styles.negativeText,
            ]}
          >
            {isPositive ? '+' : ''}
            {differencePercent.toFixed(
              2,
            )}
            %
          </Text>
        </View>
      </View>

      <View
        style={styles.chartWrapper}
      >
        <Svg
          width="100%"
          height={CHART_HEIGHT}
          viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`}
        >
          <Line
            x1={PADDING}
            y1={PADDING}
            x2={
              CHART_WIDTH -
              PADDING
            }
            y2={PADDING}
            stroke="#E9E8EF"
            strokeWidth="1"
          />

          <Line
            x1={PADDING}
            y1={
              CHART_HEIGHT / 2
            }
            x2={
              CHART_WIDTH -
              PADDING
            }
            y2={
              CHART_HEIGHT / 2
            }
            stroke="#E9E8EF"
            strokeWidth="1"
          />

          <Line
            x1={PADDING}
            y1={
              CHART_HEIGHT -
              PADDING
            }
            x2={
              CHART_WIDTH -
              PADDING
            }
            y2={
              CHART_HEIGHT -
              PADDING
            }
            stroke="#E9E8EF"
            strokeWidth="1"
          />

          <Polyline
            points={
              polylinePoints
            }
            fill="none"
            stroke="#7267D9"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {points.map(
            (point, index) => (
              <Circle
                key={index}
                cx={point.x}
                cy={point.y}
                r="3"
                fill="#7267D9"
              />
            ),
          )}
        </Svg>
      </View>

      <View style={styles.axisRow}>
        <Text style={styles.axisText}>
          {firstDate.toLocaleDateString(
            'lv-LV',
            {
              day: '2-digit',
              month: '2-digit',
            },
          )}
        </Text>

        <Text style={styles.axisText}>
          {lastDate.toLocaleDateString(
            'lv-LV',
            {
              day: '2-digit',
              month: '2-digit',
            },
          )}
        </Text>
      </View>

      <View style={styles.rangeRow}>
        <View>
          <Text
            style={
              styles.rangeLabel
            }
          >
            Zemākā vērtība
          </Text>

          <Text
            style={
              styles.rangeValue
            }
          >
            {minValue.toFixed(2)} €
          </Text>
        </View>

        <View
          style={
            styles.rangeRight
          }
        >
          <Text
            style={
              styles.rangeLabel
            }
          >
            Augstākā vērtība
          </Text>

          <Text
            style={
              styles.rangeValue
            }
          >
            {maxValue.toFixed(2)} €
          </Text>
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 18,
    padding: 18,
    borderRadius: 20,
    backgroundColor: '#FFFFFF',
  },

  titleRow: {
    flexDirection: 'row',
    justifyContent:
      'space-between',
    alignItems: 'flex-start',
  },

  label: {
    color: '#9997A6',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  title: {
    marginTop: 5,
    color: '#222138',
    fontSize: 16,
    fontWeight: '700',
  },

  pointCount: {
    color: '#9997A6',
    fontSize: 9,
  },

  periodRow: {
    marginTop: 16,
    flexDirection: 'row',
    backgroundColor: '#F7F7FB',
    borderRadius: 12,
    padding: 4,
  },

  periodButton: {
    flex: 1,
    height: 32,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },

  periodButtonActive: {
    backgroundColor: '#FFFFFF',
  },

  periodText: {
    color: '#9997A6',
    fontSize: 10,
    fontWeight: '600',
  },

  periodTextActive: {
    color: '#584DBD',
    fontWeight: '700',
  },

  valueRow: {
    marginTop: 18,
    flexDirection: 'row',
    justifyContent:
      'space-between',
    alignItems: 'center',
  },

  currentLabel: {
    color: '#9997A6',
    fontSize: 9,
  },

  currentValue: {
    marginTop: 4,
    color: '#222138',
    fontSize: 22,
    fontWeight: '700',
  },

  changeBadge: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
  },

  positiveBadge: {
    backgroundColor: '#E5F4EE',
  },

  negativeBadge: {
    backgroundColor: '#FBECEF',
  },

  changeText: {
    fontSize: 11,
    fontWeight: '700',
  },

  positiveText: {
    color: '#287A64',
  },

  negativeText: {
    color: '#B64C5A',
  },

  chartWrapper: {
    marginTop: 18,
    width: '100%',
    overflow: 'hidden',
  },

  axisRow: {
    marginTop: 2,
    flexDirection: 'row',
    justifyContent:
      'space-between',
  },

  axisText: {
    color: '#9997A6',
    fontSize: 9,
  },

  rangeRow: {
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: '#E9E8EF',
    flexDirection: 'row',
    justifyContent:
      'space-between',
  },

  rangeRight: {
    alignItems: 'flex-end',
  },

  rangeLabel: {
    color: '#9997A6',
    fontSize: 9,
  },

  rangeValue: {
    marginTop: 3,
    color: '#222138',
    fontSize: 12,
    fontWeight: '700',
  },

  empty: {
    marginTop: 18,
    paddingVertical: 20,
  },

  emptyTitle: {
    color: '#222138',
    fontSize: 13,
    fontWeight: '700',
  },

  emptyText: {
    marginTop: 6,
    color: '#6D6B7D',
    fontSize: 11,
    lineHeight: 17,
  },
});