import React, { memo } from 'react';
import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
  ViewStyle
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { palette, radii, shadows, spacing, typography } from '@/theme';
import { rewriteImageUrl } from '@/utils/imageSource';
import { syntheticChef, syntheticRating } from '@/utils/meal';

type RecipeCardProps = {
  id: string;
  title: string;
  thumbnail: string;
  onPress?: () => void;
  style?: ViewStyle;
};

const RecipeCardComponent = ({
  id,
  title,
  thumbnail,
  onPress,
  style
}: RecipeCardProps) => {
  const rating = syntheticRating(id).toFixed(1);
  const chef = syntheticChef(id);

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        style,
        pressed && { transform: [{ scale: 0.98 }] }
      ]}
    >
      <Image source={{ uri: rewriteImageUrl(thumbnail) }} style={styles.image} />
      <View style={styles.ratingBadge}>
        <Ionicons name="star" size={11} color={palette.star} />
        <Text style={styles.ratingText}>{rating}</Text>
      </View>
      <View style={styles.gradient} />
      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={2}>
          {title}
        </Text>
        <Text style={styles.chef} numberOfLines={1}>
          By {chef}
        </Text>
      </View>
    </Pressable>
  );
};

export const RecipeCard = memo(RecipeCardComponent);

const styles = StyleSheet.create({
  card: {
    borderRadius: radii.lg,
    overflow: 'hidden',
    backgroundColor: palette.surface,
    aspectRatio: 0.88,
    ...(shadows.card as object)
  },
  image: {
    ...StyleSheet.absoluteFillObject,
    width: '100%',
    height: '100%'
  },
  gradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: '55%',
    backgroundColor: 'rgba(0,0,0,0.45)'
  },
  ratingBadge: {
    position: 'absolute',
    top: spacing(2),
    right: spacing(2),
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: spacing(1.5),
    paddingVertical: 3,
    backgroundColor: 'rgba(15,27,45,0.55)',
    borderRadius: radii.pill
  },
  ratingText: {
    ...typography.caption,
    color: palette.textOnDark
  },
  content: {
    position: 'absolute',
    left: spacing(3),
    right: spacing(3),
    bottom: spacing(3)
  },
  title: {
    ...typography.titleSm,
    color: palette.textOnDark,
    marginBottom: 2
  },
  chef: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.85)'
  }
});
