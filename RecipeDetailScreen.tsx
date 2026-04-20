import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { palette, radii, spacing, typography } from '@/theme';
import {
  SpeechStatus,
  useSpeechRecognition
} from '@/hooks/useSpeechRecognition';
import { routeVoiceQuery } from '@/utils/voiceQueryRouter';

type VoiceSearchSheetProps = {
  visible: boolean;
  categories: string[];
  onClose: () => void;
  onResult: (transcript: string) => void;
};

const statusCopy: Record<SpeechStatus, string> = {
  idle: 'Tap the mic and tell me what to cook.',
  listening: 'Listening...',
  processing: 'Got it! Finding recipes...',
  error: 'Sorry, we missed that.'
};

export const VoiceSearchSheet = ({
  visible,
  categories,
  onClose,
  onResult
}: VoiceSearchSheetProps) => {
  const {
    available,
    status,
    transcript,
    partial,
    error,
    start,
    stop,
    reset
  } = useSpeechRecognition();

  const pulse = useRef(new Animated.Value(0)).current;
  const deliveredRef = useRef<string | null>(null);
  const [typed, setTyped] = useState('');
  const [showTyped, setShowTyped] = useState(false);

  useEffect(() => {
    if (!visible) {
      stop();
      reset();
      deliveredRef.current = null;
      setTyped('');
      setShowTyped(false);
      return;
    }
    reset();
    deliveredRef.current = null;
    if (available) {
      start();
    } else {
      setShowTyped(true);
    }
  }, [visible, available, start, stop, reset]);

  useEffect(() => {
    if (status === 'listening') {
      const loop = Animated.loop(
        Animated.sequence([
          Animated.timing(pulse, {
            toValue: 1,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true
          }),
          Animated.timing(pulse, {
            toValue: 0,
            duration: 900,
            easing: Easing.inOut(Easing.ease),
            useNativeDriver: true
          })
        ])
      );
      loop.start();
      return () => loop.stop();
    }
    pulse.setValue(0);
    return undefined;
  }, [status, pulse]);

  // Auto-reveal the text fallback once the recognizer errors out – usually
  // means the emulator has no mic or permissions were denied.
  useEffect(() => {
    if (status === 'error') setShowTyped(true);
  }, [status]);

  useEffect(() => {
    if (transcript && deliveredRef.current !== transcript) {
      deliveredRef.current = transcript;
      const timer = setTimeout(() => onResult(transcript), 350);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [transcript, onResult]);

  const scale = pulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.25] });
  const opacity = pulse.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0] });

  const handleToggle = () => {
    if (status === 'listening') {
      stop();
    } else {
      start();
    }
  };

  const display = transcript || partial || typed;

  // Live preview of the router's decision – shown as a chip under the
  // transcript so the category/keyword split is visible before committing.
  const preview = useMemo(() => {
    const v = display.trim();
    if (!v) return null;
    try { return routeVoiceQuery(v, categories); } catch { return null; }
  }, [display, categories]);

  const submitTyped = useCallback(() => {
    const value = typed.trim();
    if (!value) return;
    stop();
    onResult(value);
  }, [typed, stop, onResult]);

  const friendlyError = useMemo(() => {
    if (!error) return null;
    if (/no match|no.?speech/i.test(error)) {
      return "We didn't catch any speech. Check your microphone or type below.";
    }
    if (/permission/i.test(error)) {
      return 'Microphone permission is required for voice search.';
    }
    return error;
  }, [error]);

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <Pressable style={styles.backdrop} onPress={onClose}>
          <Pressable style={styles.sheet} onPress={() => undefined}>
            <View style={styles.handle} />
            <Text style={styles.title}>Voice search</Text>
            <Text style={styles.subtitle}>{statusCopy[status]}</Text>

            <View style={styles.micWrapper}>
              <Animated.View
                style={[
                  styles.micHalo,
                  { transform: [{ scale }], opacity }
                ]}
              />
              <Pressable
                disabled={!available}
                onPress={handleToggle}
                style={({ pressed }) => [
                  styles.micButton,
                  status === 'listening' && styles.micButtonActive,
                  pressed && { opacity: 0.8 },
                  !available && { opacity: 0.5 }
                ]}
              >
                <Ionicons name="mic" color={palette.textOnDark} size={32} />
              </Pressable>
            </View>

            <View style={styles.transcriptBox}>
              <Text style={styles.transcriptLabel}>You said</Text>
              <Text style={styles.transcript} numberOfLines={3}>
                {display || (available
                  ? '...'
                  : 'Voice capture is unavailable in Expo Go. Build a dev client to enable.')}
              </Text>
              {preview ? (
                <View style={styles.routeChip}>
                  <Ionicons
                    name={preview.kind === 'category' ? 'pricetag' : 'search'}
                    size={12}
                    color={palette.accentDark}
                  />
                  <Text style={styles.routeChipLabel}>
                    {preview.kind === 'category'
                      ? `Category · ${preview.category}`
                      : `Keyword · ${preview.keyword || preview.original}`}
                  </Text>
                </View>
              ) : null}
            </View>

            {friendlyError ? <Text style={styles.error}>{friendlyError}</Text> : null}

            {showTyped ? (
              <View style={styles.typedRow}>
                <TextInput
                  value={typed}
                  onChangeText={setTyped}
                  placeholder="or type a phrase, e.g. “Seafood” or “jollof rice”"
                  placeholderTextColor={palette.textMuted}
                  style={styles.typedInput}
                  returnKeyType="search"
                  onSubmitEditing={submitTyped}
                  autoFocus
                />
                <Pressable
                  onPress={submitTyped}
                  disabled={typed.trim().length === 0}
                  style={({ pressed }) => [
                    styles.typedSubmit,
                    (pressed || typed.trim().length === 0) && { opacity: 0.6 }
                  ]}
                >
                  <Ionicons name="arrow-forward" size={18} color={palette.textOnDark} />
                </Pressable>
              </View>
            ) : (
              <Pressable
                onPress={() => setShowTyped(true)}
                style={({ pressed }) => [styles.typeLink, pressed && { opacity: 0.6 }]}
              >
                <Text style={styles.typeLinkLabel}>Type a phrase instead</Text>
              </Pressable>
            )}

            <Pressable
              onPress={onClose}
              style={({ pressed }) => [styles.cancel, pressed && { opacity: 0.7 }]}
            >
              <Text style={styles.cancelLabel}>Cancel</Text>
            </Pressable>
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  backdrop: {
    flex: 1,
    backgroundColor: palette.overlay,
    justifyContent: 'flex-end'
  },
  sheet: {
    backgroundColor: palette.surface,
    paddingHorizontal: spacing(6),
    paddingTop: spacing(3),
    paddingBottom: spacing(10),
    borderTopLeftRadius: radii.xl,
    borderTopRightRadius: radii.xl
  },
  handle: {
    height: 4,
    width: 44,
    borderRadius: 2,
    backgroundColor: palette.divider,
    alignSelf: 'center',
    marginBottom: spacing(4)
  },
  title: {
    ...typography.titleLg,
    color: palette.textPrimary,
    textAlign: 'center'
  },
  subtitle: {
    ...typography.body,
    color: palette.textSecondary,
    textAlign: 'center',
    marginTop: spacing(2)
  },
  micWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: spacing(6)
  },
  micHalo: {
    position: 'absolute',
    height: 120,
    width: 120,
    borderRadius: 60,
    backgroundColor: palette.accent
  },
  micButton: {
    height: 84,
    width: 84,
    borderRadius: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: palette.accent
  },
  micButtonActive: {
    backgroundColor: palette.accentDark
  },
  transcriptBox: {
    backgroundColor: palette.backgroundMuted,
    padding: spacing(4),
    borderRadius: radii.md,
    marginBottom: spacing(3)
  },
  transcriptLabel: {
    ...typography.caption,
    color: palette.textMuted,
    marginBottom: spacing(1),
    textTransform: 'uppercase',
    letterSpacing: 0.8
  },
  transcript: {
    ...typography.body,
    color: palette.textPrimary,
    minHeight: 22
  },
  routeChip: {
    alignSelf: 'flex-start',
    marginTop: spacing(2),
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(1),
    paddingHorizontal: spacing(2.5),
    paddingVertical: 4,
    borderRadius: radii.pill,
    backgroundColor: palette.accentSoft
  },
  routeChipLabel: {
    ...typography.caption,
    color: palette.accentDark
  },
  error: {
    ...typography.bodySm,
    color: palette.danger,
    textAlign: 'center',
    marginBottom: spacing(2)
  },
  typedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing(2),
    marginBottom: spacing(3)
  },
  typedInput: {
    flex: 1,
    ...typography.body,
    color: palette.textPrimary,
    paddingHorizontal: spacing(3),
    paddingVertical: spacing(2.5),
    backgroundColor: palette.backgroundMuted,
    borderRadius: radii.md
  },
  typedSubmit: {
    height: 44,
    width: 44,
    borderRadius: 22,
    backgroundColor: palette.accentDark,
    alignItems: 'center',
    justifyContent: 'center'
  },
  typeLink: {
    alignSelf: 'center',
    paddingVertical: spacing(1.5),
    paddingHorizontal: spacing(3),
    marginBottom: spacing(1)
  },
  typeLinkLabel: {
    ...typography.bodySm,
    color: palette.accentDark
  },
  cancel: {
    alignSelf: 'center',
    paddingVertical: spacing(2),
    paddingHorizontal: spacing(6)
  },
  cancelLabel: {
    ...typography.label,
    color: palette.textSecondary
  }
});
