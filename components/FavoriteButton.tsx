import React, { useRef } from 'react';
import { TouchableOpacity, Animated, StyleSheet, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFavorites } from '../store/useFavorites';
import { useUI } from '../store/useUI';
import * as Haptics from 'expo-haptics';

interface FavoriteButtonProps {
  product: any;
  size?: number;
  style?: ViewStyle;
}

export default function FavoriteButton({ product, size = 20, style }: FavoriteButtonProps) {
  const { toggleFavorite, isFavorited } = useFavorites();
  const { showToast } = useUI();
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const favorited = isFavorited(product.id);

  const handlePress = async () => {
    // 1. Trigger Animation
    Animated.sequence([
      Animated.timing(scaleAnim, {
        toValue: 1.4,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 3,
        useNativeDriver: true,
      }),
    ]).start();

    // 2. Haptic Feedback
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);

    // 3. Toggle (Now optimistic and debounced internally)
    const nowFavorited = await toggleFavorite(product);

    // 4. Show Toast
    showToast({
      message: nowFavorited ? "تمت الإضافة للمفضلة ❤️" : "تمت الإزالة من المفضلة",
      type: nowFavorited ? "success" : "info",
      duration: 1500
    });
  };

  return (
    <TouchableOpacity 
      activeOpacity={0.7}
      onPress={handlePress} 
      style={[styles.container, style]}
    >
      <Animated.View style={{ transform: [{ scale: scaleAnim }] }}>
        <Ionicons 
          name={favorited ? "heart" : "heart-outline"} 
          size={size} 
          color={favorited ? "#ef4444" : "#64748b"} 
        />
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
});
