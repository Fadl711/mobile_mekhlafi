import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, Dimensions } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../constants/theme';
import FavoriteButton from './FavoriteButton';
import { BASE_URL } from '../api/client';

const { width } = Dimensions.get("window");
const CARD_WIDTH = width / 2 - 24;

interface ProductCardProps {
  item: any;
  onPress: () => void;
  onAddToCart: (item: any) => void;
  colors: any;
  isDark: boolean;
}

const ProductCard = ({ item, onPress, onAddToCart, colors, isDark }: ProductCardProps) => {
  const isOutOfStock = item.stock === 0;

  return (
    <TouchableOpacity
      style={[
        styles.card,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
      activeOpacity={0.9}
      onPress={onPress}
    >
      <View style={styles.imageContainer}>
        {item.image_url ? (
          <Image
            source={{ uri: `${BASE_URL}${item.image_url}` }}
            style={styles.image}
          />
        ) : (
          <View style={[styles.placeholderImage, { backgroundColor: isDark ? "#334155" : "#f1f5f9" }]}>
            <Ionicons name="image-outline" size={40} color="#94a3b8" />
          </View>
        )}
        
        <FavoriteButton 
          product={item} 
          style={styles.favoriteButton} 
        />

        {isOutOfStock && (
          <View style={[styles.badge, { backgroundColor: "#ef4444" }]}>
            <Text style={styles.badgeText}>نفذ</Text>
          </View>
        )}
      </View>

      <View style={styles.cardInfo}>
        {item.category && (
          <Text
            style={[
              styles.cardCategory,
              { color: colors.textSecondary },
            ]}
            numberOfLines={1}
          >
            {item.category.name}
          </Text>
        )}
        <Text
          style={[styles.productTitle, { color: colors.text }]}
          numberOfLines={2}
        >
          {item.name}
        </Text>
        <View style={styles.cardFooter}>
          <View style={styles.priceContainer}>
            <Text style={styles.price}>{item.price}</Text>
            <Text style={styles.currency}> {item.currency_symbol || 'ر.ي'}</Text>
            <Text style={[styles.unitLabel, { color: colors.textSecondary }]}> / {item.unit_name || 'قطعة'}</Text>
          </View>
          <TouchableOpacity
            style={[
              styles.addButton,
              isOutOfStock && styles.addButtonDisabled,
            ]}
            disabled={isOutOfStock}
            onPress={() => onAddToCart(item)}
          >
            <Ionicons name="add" size={20} color="#fff" />
          </TouchableOpacity>
        </View>
      </View>
    </TouchableOpacity>
  );
};

export default React.memo(ProductCard);

const styles = StyleSheet.create({
  card: {
    width: CARD_WIDTH,
    borderRadius: 20,
    marginBottom: 16,
    overflow: "hidden",
    shadowColor: "#0f172a",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 3,
    borderWidth: 1,
  },
  imageContainer: {
    width: "100%",
    height: CARD_WIDTH * 0.9,
    backgroundColor: "#f8fafc",
    position: "relative",
  },
  image: { width: "100%", height: "100%", resizeMode: "cover" },
  placeholderImage: { flex: 1, justifyContent: "center", alignItems: "center" },
  badge: {
    position: "absolute",
    top: 10,
    left: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  badgeText: { color: "#fff", fontSize: 10, fontWeight: "bold" },
  
  favoriteButton: {
    position: 'absolute',
    top: 10,
    right: 10,
  },

  cardInfo: { padding: 12 },
  cardCategory: { fontSize: 10, fontWeight: "600", marginBottom: 2 },
  productTitle: {
    fontSize: 14,
    fontWeight: "700",
    textAlign: "right",
    lineHeight: 20,
    height: 40,
    marginBottom: 6,
  },
  cardFooter: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
    gap: 4,
  },
  priceContainer: { 
    flexDirection: "row-reverse", 
    alignItems: "baseline",
    flex: 1,
    flexWrap: "wrap",
  },
  price: { fontSize: 16, fontWeight: "900", color: COLORS.primary },
  currency: { fontSize: 10, color: "#94a3b8", fontWeight: "700", marginRight: 2 },
  unitLabel: { fontSize: 9, fontWeight: "600" },

  addButton: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: COLORS.secondary,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: COLORS.secondary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 4,
  },
  addButtonDisabled: {
    backgroundColor: "#cbd5e1",
    shadowOpacity: 0,
    elevation: 0,
  },
});
