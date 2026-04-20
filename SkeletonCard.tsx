import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { palette, spacing, typography } from '@/theme';

type EmptyStateProps = {
  title: string;
  description?: string;
  icon?: keyof typeof Ionicons.glyphMap;
};

export const EmptyState = ({
  title,
  description,
  icon = 'restaurant-outline'
}: EmptyStateProps) => (
  <View style={styles.wrapper}>
    <View style={styles.iconWrapper}>
      <Ionicons name={icon} size={28} color={palette.accent} />
    </View>
    <Text style={styles.title}>{title}</Text>
    {description ? <Text style={styles.description}>{description}</Text> : null}
  </View>
);

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing(16)
  },
  iconWrapper: {
    height: 64,
    width: 64,
    borderRadius: 32,
    backgroundColor: palette.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing(4)
  },
  title: {
    ...typography.titleMd,
    color: palette.textPrimary,
    marginBottom: spacing(1)
  },
  description: {
    ...typography.body,
    color: palette.textSecondary,
    textAlign: 'center',
    maxWidth: 280
  }
});
