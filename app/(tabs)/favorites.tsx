import React, { useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Image,
  Dimensions,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import FavoriteButton from "../../components/FavoriteButton";
import ProductCard from "../../components/ProductCard";
import { useFavorites } from "../../store/useFavorites";
import { useCart } from "../../store/useCart";
import { useUI } from "../../store/useUI";
import { COLORS } from "../../constants/theme";
import { useTheme } from "../../contexts/ThemeContext";
import { BASE_URL } from "../../api/client";
import * as Haptics from "expo-haptics";

const { width } = Dimensions.get("window");
const CARD_WIDTH = width / 2 - 24;

export default function FavoritesScreen() {
  const { items, fetchFavorites, loading, toggleFavorite } = useFavorites();
  const { addItem } = useCart();
  const { showToast } = useUI();
  const { colors, isDark } = useTheme();
  const router = useRouter();

  useEffect(() => {
    fetchFavorites();
  }, []);

  const onRefresh = useCallback(() => {
    fetchFavorites();
  }, []);

  const handleAddToCart = (item: any) => {
    if (item.stock === 0) return;
    
    addItem({
      product_id: item.id,
      name: item.name,
      price: parseFloat(item.price),
      quantity: 1,
      image_url: item.image_url,
      currency_symbol: item.currency_symbol || 'ر.ي'
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    showToast({ message: "تمت الإضافة للسلة بنجاح! 🛒" });
  };

  const renderItem = ({ item }: { item: any }) => (
    <ProductCard
      item={item}
      colors={colors}
      isDark={isDark}
      onPress={() => router.push(`/product/${item.id}` as any)}
      onAddToCart={handleAddToCart}
    />
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top"]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>المفضلة</Text>
        <Ionicons name="heart" size={28} color="#ef4444" />
      </View>

      <FlatList
        data={items}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        contentContainerStyle={styles.listContent}
        columnWrapperStyle={styles.row}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={loading} onRefresh={onRefresh} colors={[COLORS.primary]} />
        }
        ListEmptyComponent={
          !loading ? (
            <View style={styles.emptyState}>
              <View style={[styles.emptyCircle, { backgroundColor: isDark ? colors.card : "#f1f5f9" }]}>
                <Ionicons name="heart-dislike-outline" size={48} color={COLORS.primary} />
              </View>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                قائمتك فارغة
              </Text>
              <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
                لم تقم بإضافة أي منتجات للمفضلة بعد، اكتشف متجرنا الآن!
              </Text>
            </View>
          ) : (
            <View style={styles.center}>
              <ActivityIndicator size="large" color={COLORS.primary} />
            </View>
          )
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 15,
  },
  title: { fontSize: 24, fontWeight: "900" },
  center: { flex: 1, justifyContent: "center", alignItems: "center", marginTop: 50 },
  
  listContent: { paddingBottom: 40 },
  row: { justifyContent: "space-between", paddingHorizontal: 16 },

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
    backgroundColor: 'rgba(255,255,255,0.9)',
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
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
    marginTop: 4,
  },
  priceContainer: { flexDirection: "row-reverse", alignItems: "center" },
  price: { fontSize: 18, fontWeight: "900", color: COLORS.primary },
  currency: { fontSize: 11, color: "#94a3b8", fontWeight: "600", marginRight: 2 },
  unitLabel: { fontSize: 9, fontWeight: "600" },

  addButton: {
    width: 34,
    height: 34,
    borderRadius: 12,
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

  emptyState: { alignItems: "center", justifyContent: "center", marginTop: 100 },
  emptyCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 16,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 6,
  },
  emptySubtitle: {
    fontSize: 14,
    textAlign: "center",
    paddingHorizontal: 40,
  },
});
