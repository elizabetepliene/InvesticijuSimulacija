import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';

import {
  ActivityIndicator,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

import {
  getLessonById,
  lessons,
} from '../../data/lessons';

import {
  isLessonCompleted,
  markLessonCompleted,
} from '../../services/database';

export default function LessonScreen() {
  const { id } = useLocalSearchParams<{
    id: string;
  }>();

  const lesson = getLessonById(id);

  const [loadingProgress, setLoadingProgress] =
    useState(true);

  const [completed, setCompleted] =
    useState(false);

  const [saving, setSaving] =
    useState(false);

  useEffect(() => {
    loadProgress();
  }, [id]);

  async function loadProgress() {
    try {
      setLoadingProgress(true);

      const result =
        await isLessonCompleted(id);

      setCompleted(result);
    } finally {
      setLoadingProgress(false);
    }
  }

  async function completeLesson() {
    if (!lesson || completed) {
      return;
    }

    try {
      setSaving(true);

      await markLessonCompleted(
        lesson.id,
      );

      setCompleted(true);
    } finally {
      setSaving(false);
    }
  }

  if (!lesson) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorTitle}>
          Nodarbība nav atrasta
        </Text>

        <Pressable
          style={styles.backErrorButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backErrorText}>
            Atpakaļ
          </Text>
        </Pressable>
      </View>
    );
  }

  if (loadingProgress) {
    return (
      <View style={styles.center}>
        <ActivityIndicator
          size="large"
          color="#7267D9"
        />

        <Text style={styles.loadingText}>
          Ielādē nodarbību...
        </Text>
      </View>
    );
  }

  const currentIndex =
    lessons.findIndex(
      (item) => item.id === lesson.id,
    );

  const nextLesson =
    currentIndex >= 0 &&
    currentIndex <
      lessons.length - 1
      ? lessons[currentIndex + 1]
      : null;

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
            Nodarbība {lesson.number}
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
          <View style={styles.hero}>
            <View style={styles.iconBox}>
              <Text style={styles.iconText}>
                {lesson.icon}
              </Text>
            </View>

            <View
              style={styles.titleRow}
            >
              <Text
                style={styles.lessonNumber}
              >
                NODARBĪBA{' '}
                {lesson.number}
              </Text>

              {completed && (
                <View
                  style={
                    styles.completedChip
                  }
                >
                  <Text
                    style={
                      styles.completedChipText
                    }
                  >
                    Pabeigta
                  </Text>
                </View>
              )}
            </View>

            <Text style={styles.title}>
              {lesson.title}
            </Text>

            <Text
              style={styles.description}
            >
              {lesson.description}
            </Text>

            <View style={styles.metaRow}>
              <View
                style={styles.metaChip}
              >
                <Text
                  style={styles.metaText}
                >
                  {lesson.duration}
                </Text>
              </View>

              <View
                style={styles.metaChip}
              >
                <Text
                  style={styles.metaText}
                >
                  Iesācējiem
                </Text>
              </View>
            </View>
          </View>

          {lesson.sections.map(
            (section, index) => (
              <View
                key={`${lesson.id}-${index}`}
                style={styles.section}
              >
                <View
                  style={
                    styles.sectionNumber
                  }
                >
                  <Text
                    style={
                      styles.sectionNumberText
                    }
                  >
                    {index + 1}
                  </Text>
                </View>

                <View
                  style={
                    styles.sectionContent
                  }
                >
                  <Text
                    style={
                      styles.sectionTitle
                    }
                  >
                    {section.title}
                  </Text>

                  <Text
                    style={
                      styles.sectionText
                    }
                  >
                    {section.text}
                  </Text>
                </View>
              </View>
            ),
          )}

          {lesson.example && (
            <View
              style={
                styles.exampleCard
              }
            >
              <Text
                style={
                  styles.exampleEyebrow
                }
              >
                PIEMĒRS
              </Text>

              <Text
                style={
                  styles.exampleTitle
                }
              >
                {lesson.example.title}
              </Text>

              <Text
                style={
                  styles.exampleText
                }
              >
                {lesson.example.text}
              </Text>
            </View>
          )}

          <View
            style={styles.rememberCard}
          >
            <Text
              style={
                styles.rememberEyebrow
              }
            >
              ATCERIES
            </Text>

            <Text
              style={
                styles.rememberTitle
              }
            >
              Galvenais no šīs
              nodarbības
            </Text>

            <View
              style={styles.rememberList}
            >
              {lesson.remember.map(
                (item, index) => (
                  <View
                    key={`${lesson.id}-remember-${index}`}
                    style={
                      styles.rememberRow
                    }
                  >
                    <View
                      style={
                        styles.rememberDot
                      }
                    />

                    <Text
                      style={
                        styles.rememberText
                      }
                    >
                      {item}
                    </Text>
                  </View>
                ),
              )}
            </View>
          </View>

          {!completed ? (
            <Pressable
              disabled={saving}
              style={[
                styles.completeButton,
                saving &&
                  styles.completeButtonDisabled,
              ]}
              onPress={
                completeLesson
              }
            >
              <Text
                style={
                  styles.completeButtonText
                }
              >
                {saving
                  ? 'Saglabā...'
                  : 'Pabeigt nodarbību'}
              </Text>
            </Pressable>
          ) : (
            <View
              style={
                styles.completedCard
              }
            >
              <View
                style={
                  styles.completedCircle
                }
              >
                <Text
                  style={
                    styles.completedCheck
                  }
                >
                  ✓
                </Text>
              </View>

              <View
                style={
                  styles.completedContent
                }
              >
                <Text
                  style={
                    styles.completedTitle
                  }
                >
                  Nodarbība pabeigta
                </Text>

                <Text
                  style={
                    styles.completedText
                  }
                >
                  Tavs progress ir
                  saglabāts šajā ierīcē.
                </Text>
              </View>
            </View>
          )}

          <View
            style={styles.practiceCard}
          >
            <Text
              style={
                styles.practiceTitle
              }
            >
              Izmēģini praksē
            </Text>

            <Text
              style={
                styles.practiceText
              }
            >
              Atver simulatoru un
              paskaties, kā šī tēma
              izskatās tavā virtuālajā
              portfelī.
            </Text>

            <Pressable
              style={
                styles.marketButton
              }
              onPress={() =>
                router.push('/market')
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

          {nextLesson ? (
            <Pressable
              style={styles.nextButton}
              onPress={() =>
                router.replace({
                  pathname:
                    '/learn/[id]',
                  params: {
                    id:
                      nextLesson.id,
                  },
                })
              }
            >
              <View>
                <Text
                  style={
                    styles.nextLabel
                  }
                >
                  NĀKAMĀ NODARBĪBA
                </Text>

                <Text
                  style={
                    styles.nextTitle
                  }
                >
                  {nextLesson.title}
                </Text>
              </View>

              <Text
                style={styles.nextArrow}
              >
                →
              </Text>
            </Pressable>
          ) : (
            <View
              style={
                styles.finishedCard
              }
            >
              <Text
                style={
                  styles.finishedTitle
                }
              >
                Tu esi izgājusi visas
                nodarbības
              </Text>

              <Text
                style={
                  styles.finishedText
                }
              >
                Tagad vari izmantot
                simulatoru un pielietot
                apgūto praksē.
              </Text>
            </View>
          )}

          <Pressable
            style={
              styles.backToLearnButton
            }
            onPress={() =>
              router.replace('/learn')
            }
          >
            <Text
              style={
                styles.backToLearnText
              }
            >
              Atpakaļ uz visām
              nodarbībām
            </Text>
          </Pressable>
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
    color: '#222138',
    fontSize: 24,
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
    alignItems: 'flex-start',
  },

  iconBox: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#EEECFF',
    alignItems: 'center',
    justifyContent: 'center',
  },

  iconText: {
    color: '#584DBD',
    fontSize: 20,
    fontWeight: '700',
  },

  titleRow: {
    marginTop: 18,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent:
      'space-between',
  },

  lessonNumber: {
    color: '#584DBD',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.8,
  },

  completedChip: {
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 9,
    backgroundColor: '#E5F4EE',
  },

  completedChipText: {
    color: '#287A64',
    fontSize: 9,
    fontWeight: '700',
  },

  title: {
    marginTop: 7,
    color: '#222138',
    fontSize: 28,
    fontWeight: '700',
  },

  description: {
    marginTop: 8,
    color: '#6D6B7D',
    fontSize: 13,
    lineHeight: 20,
  },

  metaRow: {
    marginTop: 14,
    flexDirection: 'row',
    gap: 8,
  },

  metaChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
  },

  metaText: {
    color: '#6D6B7D',
    fontSize: 10,
    fontWeight: '600',
  },

  section: {
    marginTop: 26,
    flexDirection: 'row',
  },

  sectionNumber: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#242342',
    alignItems: 'center',
    justifyContent: 'center',
  },

  sectionNumberText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },

  sectionContent: {
    flex: 1,
    marginLeft: 12,
  },

  sectionTitle: {
    color: '#222138',
    fontSize: 16,
    fontWeight: '700',
  },

  sectionText: {
    marginTop: 6,
    color: '#6D6B7D',
    fontSize: 12,
    lineHeight: 19,
  },

  exampleCard: {
    marginTop: 26,
    padding: 18,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
  },

  exampleEyebrow: {
    color: '#9997A6',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  exampleTitle: {
    marginTop: 7,
    color: '#222138',
    fontSize: 15,
    fontWeight: '700',
  },

  exampleText: {
    marginTop: 7,
    color: '#6D6B7D',
    fontSize: 12,
    lineHeight: 19,
  },

  rememberCard: {
    marginTop: 18,
    padding: 18,
    borderRadius: 18,
    backgroundColor: '#EEECFF',
  },

  rememberEyebrow: {
    color: '#584DBD',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 0.5,
  },

  rememberTitle: {
    marginTop: 7,
    color: '#222138',
    fontSize: 15,
    fontWeight: '700',
  },

  rememberList: {
    marginTop: 12,
  },

  rememberRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: 9,
  },

  rememberDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#7267D9',
    marginTop: 6,
  },

  rememberText: {
    flex: 1,
    marginLeft: 9,
    color: '#6D6B7D',
    fontSize: 11,
    lineHeight: 17,
  },

  completeButton: {
    marginTop: 20,
    height: 52,
    borderRadius: 15,
    backgroundColor: '#7267D9',
    alignItems: 'center',
    justifyContent: 'center',
  },

  completeButtonDisabled: {
    opacity: 0.5,
  },

  completeButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },

  completedCard: {
    marginTop: 20,
    padding: 16,
    borderRadius: 17,
    backgroundColor: '#E5F4EE',
    flexDirection: 'row',
    alignItems: 'center',
  },

  completedCircle: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: '#287A64',
    alignItems: 'center',
    justifyContent: 'center',
  },

  completedCheck: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },

  completedContent: {
    flex: 1,
    marginLeft: 12,
  },

  completedTitle: {
    color: '#205F50',
    fontSize: 13,
    fontWeight: '700',
  },

  completedText: {
    marginTop: 3,
    color: '#4C746A',
    fontSize: 10,
  },

  practiceCard: {
    marginTop: 18,
    padding: 18,
    borderRadius: 18,
    backgroundColor: '#242342',
  },

  practiceTitle: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },

  practiceText: {
    marginTop: 6,
    color: '#C8C5D8',
    fontSize: 11,
    lineHeight: 17,
  },

  marketButton: {
    marginTop: 14,
    height: 42,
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

  nextButton: {
    marginTop: 22,
    minHeight: 74,
    padding: 16,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  nextLabel: {
    color: '#9997A6',
    fontSize: 8,
    fontWeight: '700',
    letterSpacing: 0.4,
  },

  nextTitle: {
    marginTop: 4,
    color: '#222138',
    fontSize: 14,
    fontWeight: '700',
  },

  nextArrow: {
    color: '#584DBD',
    fontSize: 22,
  },

  finishedCard: {
    marginTop: 22,
    padding: 18,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
  },

  finishedTitle: {
    color: '#222138',
    fontSize: 15,
    fontWeight: '700',
  },

  finishedText: {
    marginTop: 6,
    color: '#6D6B7D',
    fontSize: 11,
    lineHeight: 17,
  },

  backToLearnButton: {
    marginTop: 16,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },

  backToLearnText: {
    color: '#584DBD',
    fontSize: 11,
    fontWeight: '600',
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

  backErrorButton: {
    marginTop: 16,
    height: 44,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#7267D9',
    justifyContent: 'center',
  },

  backErrorText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '700',
  },
});