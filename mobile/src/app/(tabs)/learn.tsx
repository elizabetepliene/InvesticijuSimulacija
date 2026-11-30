import { router, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';

import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import { lessons } from '../../data/lessons';

import {
  getCompletedLessonIds,
} from '../../services/database';

export default function LearnScreen() {
  const [completedIds, setCompletedIds] =
    useState<string[]>([]);

  const [loading, setLoading] =
    useState(true);

  useFocusEffect(
    useCallback(() => {
      loadProgress();
    }, []),
  );

  async function loadProgress() {
    try {
      setLoading(true);

      const ids =
        await getCompletedLessonIds();

      setCompletedIds(ids);
    } finally {
      setLoading(false);
    }
  }

  const completedLessons =
    completedIds.length;

  const progressPercent =
    lessons.length === 0
      ? 0
      : Math.round(
          (
            completedLessons /
            lessons.length
          ) * 100,
        );

  const completedSet = useMemo(
    () =>
      new Set(completedIds),
    [completedIds],
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator
          size="large"
          color="#7267D9"
        />

        <Text style={styles.loadingText}>
          Ielādē mācību progresu...
        </Text>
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
            Mācīties
          </Text>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={
            styles.content
          }
        >
          <View style={styles.hero}>
            <Text style={styles.eyebrow}>
              INVESTĪCIJU PAMATI
            </Text>

            <Text style={styles.title}>
              Mācies savā tempā
            </Text>

            <Text style={styles.subtitle}>
              Īsas nodarbības, kas palīdz
              saprast, ko tu dari
              simulatorā.
            </Text>

            <View
              style={styles.progressCard}
            >
              <View
                style={styles.progressTop}
              >
                <View>
                  <Text
                    style={
                      styles.progressLabel
                    }
                  >
                    Tavs progress
                  </Text>

                  <Text
                    style={
                      styles.progressValue
                    }
                  >
                    {completedLessons} no{' '}
                    {lessons.length}{' '}
                    nodarbībām
                  </Text>
                </View>

                <Text
                  style={
                    styles.progressPercent
                  }
                >
                  {progressPercent}%
                </Text>
              </View>

              <View
                style={
                  styles.progressTrack
                }
              >
                <View
                  style={[
                    styles.progressFill,
                    {
                      width:
                        `${progressPercent}%`,
                    },
                  ]}
                />
              </View>
            </View>
          </View>

          <View
            style={styles.sectionHeader}
          >
            <Text
              style={styles.sectionTitle}
            >
              Nodarbības
            </Text>

            <Text
              style={styles.sectionCount}
            >
              {completedLessons}/
              {lessons.length}
            </Text>
          </View>

          <View
            style={styles.lessonList}
          >
            {lessons.map(
              (lesson) => {
                const completed =
                  completedSet.has(
                    lesson.id,
                  );

                return (
                  <Pressable
                    key={lesson.id}
                    style={[
                      styles.lessonCard,

                      completed &&
                        styles.lessonCardCompleted,
                    ]}
                    onPress={() =>
                      router.push({
                        pathname:
                          '/learn/[id]',
                        params: {
                          id:
                            lesson.id,
                        },
                      })
                    }
                  >
                    <View
                      style={[
                        styles.lessonIcon,

                        completed &&
                          styles.lessonIconCompleted,
                      ]}
                    >
                      <Text
                        style={[
                          styles.lessonIconText,

                          completed &&
                            styles.lessonIconTextCompleted,
                        ]}
                      >
                        {completed
                          ? '✓'
                          : lesson.icon}
                      </Text>
                    </View>

                    <View
                      style={
                        styles.lessonContent
                      }
                    >
                      <View
                        style={
                          styles.lessonMetaRow
                        }
                      >
                        <Text
                          style={
                            styles.lessonNumber
                          }
                        >
                          NODARBĪBA{' '}
                          {lesson.number}
                        </Text>

                        <Text
                          style={
                            styles.lessonDuration
                          }
                        >
                          {completed
                            ? 'Pabeigta'
                            : lesson.duration}
                        </Text>
                      </View>

                      <Text
                        style={
                          styles.lessonTitle
                        }
                      >
                        {lesson.title}
                      </Text>

                      <Text
                        style={
                          styles.lessonDescription
                        }
                      >
                        {
                          lesson.description
                        }
                      </Text>
                    </View>

                    <Text
                      style={styles.arrow}
                    >
                      ›
                    </Text>
                  </Pressable>
                );
              },
            )}
          </View>

          {completedLessons ===
            lessons.length &&
            lessons.length > 0 && (
              <View
                style={
                  styles.allCompletedCard
                }
              >
                <View
                  style={
                    styles.allCompletedIcon
                  }
                >
                  <Text
                    style={
                      styles.allCompletedCheck
                    }
                  >
                    ✓
                  </Text>
                </View>

                <View
                  style={
                    styles.allCompletedContent
                  }
                >
                  <Text
                    style={
                      styles.allCompletedTitle
                    }
                  >
                    Pamati apgūti
                  </Text>

                  <Text
                    style={
                      styles.allCompletedText
                    }
                  >
                    Tu esi pabeigusi visas
                    pašreizējās mācību
                    nodarbības.
                  </Text>
                </View>
              </View>
            )}

          <View style={styles.tipCard}>
            <View style={styles.tipIcon}>
              <Text
                style={styles.tipIconText}
              >
                i
              </Text>
            </View>

            <View
              style={styles.tipContent}
            >
              <Text
                style={styles.tipTitle}
              >
                Mācies un izmēģini
              </Text>

              <Text
                style={styles.tipText}
              >
                Pēc nodarbības atver
                Tirgus vai Portfeļa sadaļu
                un pamēģini redzēto
                praksē ar virtuālo naudu.
              </Text>
            </View>
          </View>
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

  content: {
    padding: 20,
    paddingBottom: 40,
  },

  hero: {
    paddingTop: 6,
  },

  eyebrow: {
    color: '#584DBD',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },

  title: {
    marginTop: 8,
    color: '#222138',
    fontSize: 28,
    fontWeight: '700',
  },

  subtitle: {
    marginTop: 7,
    color: '#6D6B7D',
    fontSize: 13,
    lineHeight: 19,
    maxWidth: 320,
  },

  progressCard: {
    marginTop: 20,
    borderRadius: 18,
    backgroundColor: '#242342',
    padding: 18,
  },

  progressTop: {
    flexDirection: 'row',
    justifyContent:
      'space-between',
    alignItems: 'flex-start',
  },

  progressLabel: {
    color: '#C8C5D8',
    fontSize: 10,
    fontWeight: '600',
  },

  progressValue: {
    marginTop: 5,
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },

  progressPercent: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },

  progressTrack: {
    marginTop: 16,
    height: 7,
    borderRadius: 4,
    backgroundColor: '#3D3B60',
    overflow: 'hidden',
  },

  progressFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: '#A69EFF',
  },

  sectionHeader: {
    marginTop: 30,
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

  lessonList: {
    gap: 12,
  },

  lessonCard: {
    minHeight: 116,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    padding: 15,
    flexDirection: 'row',
    alignItems: 'center',
  },

  lessonCardCompleted: {
    borderWidth: 1,
    borderColor: '#CFE9DF',
  },

  lessonIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    backgroundColor: '#EEECFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  lessonIconCompleted: {
    backgroundColor: '#E5F4EE',
  },

  lessonIconText: {
    color: '#584DBD',
    fontSize: 17,
    fontWeight: '700',
  },

  lessonIconTextCompleted: {
    color: '#287A64',
  },

  lessonContent: {
    flex: 1,
    marginLeft: 13,
  },

  lessonMetaRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  lessonNumber: {
    color: '#9997A6',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.4,
  },

  lessonDuration: {
    marginLeft: 8,
    color: '#9997A6',
    fontSize: 9,
  },

  lessonTitle: {
    marginTop: 5,
    color: '#222138',
    fontSize: 15,
    fontWeight: '700',
  },

  lessonDescription: {
    marginTop: 5,
    color: '#6D6B7D',
    fontSize: 11,
    lineHeight: 16,
  },

  arrow: {
    marginLeft: 8,
    color: '#9997A6',
    fontSize: 26,
    fontWeight: '300',
  },

  allCompletedCard: {
    marginTop: 22,
    padding: 16,
    borderRadius: 17,
    backgroundColor: '#E5F4EE',
    flexDirection: 'row',
    alignItems: 'center',
  },

  allCompletedIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#287A64',
    alignItems: 'center',
    justifyContent: 'center',
  },

  allCompletedCheck: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },

  allCompletedContent: {
    flex: 1,
    marginLeft: 12,
  },

  allCompletedTitle: {
    color: '#205F50',
    fontSize: 13,
    fontWeight: '700',
  },

  allCompletedText: {
    marginTop: 3,
    color: '#4C746A',
    fontSize: 10,
    lineHeight: 15,
  },

  tipCard: {
    marginTop: 24,
    padding: 16,
    borderRadius: 17,
    backgroundColor: '#EEECFF',
    flexDirection: 'row',
  },

  tipIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#7267D9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  tipIconText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },

  tipContent: {
    flex: 1,
    marginLeft: 12,
  },

  tipTitle: {
    color: '#222138',
    fontSize: 13,
    fontWeight: '700',
  },

  tipText: {
    marginTop: 5,
    color: '#6D6B7D',
    fontSize: 11,
    lineHeight: 17,
  },

  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F7F7FB',
  },

  loadingText: {
    marginTop: 10,
    color: '#6D6B7D',
    fontSize: 12,
  },
});