import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  Dimensions,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import client, { BASE_URL } from "../../api/client";
import { useCart } from "../../store/useCart";
import { COLORS } from "../../constants/theme";
import { useTheme } from "../../contexts/ThemeContext";
import { useRouter } from "expo-router";
import * as Haptics from "expo-haptics";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 48) / 2;
const PRODUCT_CARD_W = width / 2 - 24;

export default function CategoriesScreen() {
  const [categories, setCategories] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  const [selectedCat, setSelectedCat] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { colors, isDark } = useTheme();
  const { addItem } = useCart();
  const router = useRouter();

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await client.get("/categories");
      setCategories(res.data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const fetchCategoryProducts = async (catId: number) => {
    try {
      const res = await client.get(`/products?category_id=${catId}`);
      setProducts(res.data);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSelectCategory = (cat: any) => {
    setSelectedCat(cat);
    fetchCategoryProducts(cat.id);
    try {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } catch {}
  };

  const handleBack = () => {
    setSelectedCat(null);
    setProducts([]);
  };

  const getImageUrl = (url: string | null) => {
    if (!url) return null;
    const cleanPath = url.replace(/^https?:\/\/[^/]+/, "");
    return `${BASE_URL}${cleanPath}`;
  };

  const handleAddToCart = (product: any) => {
    addItem({
      product_id: product.id,
      name: product.name,
      price: parseFloat(product.price),
      quantity: 1,
    });
    try {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    } catch {}
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  // ═══════════ Category Products View ═══════════
  if (selectedCat) {
    return (
      <SafeAreaView
        style={[styles.safeArea, { backgroundColor: colors.background }]}
        edges={["top"]}
      >
        {/* Header with back */}
        <View
          style={[
            styles.appBar,
            { backgroundColor: colors.card, borderBottomColor: colors.border },
          ]}
        >
          <TouchableOpacity onPress={handleBack}>
            <Ionicons name="arrow-forward" size={24} color={COLORS.primary} />
          </TouchableOpacity>
          <View style={{ alignItems: "flex-end", flex: 1, marginRight: 12 }}>
            <Text style={[styles.appBarTitle, { color: colors.text }]}>
              {selectedCat.name}
            </Text>
            <Text style={{ fontSize: 12, color: colors.textSecondary }}>
              {products.length} منتج
            </Text>
          </View>
          {selectedCat.image_url && (
            <Image
              source={{ uri: selectedCat.image_url }}
              style={styles.catHeaderImg}
            />
          )}
        </View>

        <FlatList
          data={products}
          keyExtractor={(item) => item.id.toString()}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => {
            const imageUrl = getImageUrl(item.image_url);
            const isOutOfStock = item.stock === 0;

            return (
              <TouchableOpacity
                style={[
                  styles.productCard,
                  {
                    backgroundColor: colors.card,
                    borderColor: colors.border,
                  },
                ]}
                activeOpacity={0.9}
                onPress={() => router.push(`/product/${item.id}` as any)}
              >
                <View style={styles.prodImgContainer}>
                  {imageUrl ? (
                    <Image source={{ uri: imageUrl }} style={styles.prodImg} />
                  ) : (
                    <View
                      style={[
                        styles.prodImgPlaceholder,
                        {
                          backgroundColor: isDark ? colors.card : "#f8fafc",
                        },
                      ]}
                    >
                      <Ionicons
                        name="image-outline"
                        size={36}
                        color="#cbd5e1"
                      />
                    </View>
                  )}
                  <View
                    style={[
                      styles.stockBadge,
                      {
                        backgroundColor: isOutOfStock ? "#ef4444" : "#10b981",
                      },
                    ]}
                  >
                    <Text style={styles.stockBadgeText}>
                      {isOutOfStock ? "نفذ" : "متوفر"}
                    </Text>
                  </View>
                </View>

                <View style={styles.prodInfo}>
                  <Text
                    style={[styles.prodName, { color: colors.text }]}
                    numberOfLines={2}
                  >
                    {item.name}
                  </Text>
                  <View style={styles.prodFooter}>
                    <View style={styles.priceRow}>
                      <Text style={styles.prodPrice}>{item.price}</Text>
                      <Text style={styles.prodCurrency}> ر.ي</Text>
                    </View>
                    <TouchableOpacity
                      style={[
                        styles.addBtn,
                        isOutOfStock && styles.addBtnDisabled,
                      ]}
                      disabled={isOutOfStock}
                      onPress={() => handleAddToCart(item)}
                    >
                      <Ionicons name="add" size={20} color="#fff" />
                    </TouchableOpacity>
                  </View>
                </View>
              </TouchableOpacity>
            );
          }}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons
                name="cube-outline"
                size={48}
                color={colors.textSecondary}
              />
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                لا توجد منتجات في هذا القسم
              </Text>
            </View>
          }
        />
      </SafeAreaView>
    );
  }

  // ═══════════ Categories Grid View ═══════════
  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <View
        style={[
          styles.appBar,
          { backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        <Text style={styles.brandName}>الأقسام</Text>
      </View>

      <FlatList
        data={categories}
        keyExtractor={(item) => item.id.toString()}
        numColumns={2}
        columnWrapperStyle={styles.catRow}
        contentContainerStyle={styles.catListContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              fetchCategories();
            }}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        ListHeaderComponent={
          <View style={styles.headerContainer}>
            <Text style={[styles.pageTitle, { color: colors.text }]}>
              تصفح حسب القسم
            </Text>
            <Text
              style={[styles.pageSubtitle, { color: colors.textSecondary }]}
            >
              اختر قسم لعرض المنتجات المتوفرة
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const catImg = getImageUrl(item.image_url);
          return (
            <TouchableOpacity
              style={styles.catCard}
              onPress={() => handleSelectCategory(item)}
              activeOpacity={0.9}
            >
              {catImg ? (
                <Image source={{ uri: catImg }} style={styles.catImage} />
              ) : (
                <View style={[styles.catImage, { backgroundColor: colors.card, justifyContent: 'center', alignItems: 'center' }]}>
                  <Ionicons name="grid-outline" size={40} color={COLORS.primary} />
                </View>
              )}
              <View style={styles.catGradient}>
                <View style={styles.catInfo}>
                  <Text style={styles.catName} numberOfLines={1}>{item.name}</Text>
                  <View style={styles.catCountRow}>
                    <Text style={styles.catCountText}>
                      {item.products_count ?? 0} منتج مختار
                    </Text>
                    <Ionicons name="arrow-back" size={14} color="#fff" />
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons
              name="grid-outline"
              size={48}
              color={colors.textSecondary}
            />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              لا توجد أقسام حالياً
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  appBar: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  appBarTitle: { fontSize: 18, fontWeight: "900" },
  brandName: { fontSize: 20, fontWeight: "900", color: COLORS.primary },
  catHeaderImg: { width: 40, height: 40, borderRadius: 12 },

  headerContainer: {
    paddingTop: 20,
    paddingBottom: 16,
    paddingHorizontal: 4,
    alignItems: "flex-end",
  },
  pageTitle: { fontSize: 24, fontWeight: "bold", marginBottom: 4 },
  pageSubtitle: { fontSize: 14 },

  // Categories Grid
  catListContent: { paddingHorizontal: 16, paddingBottom: 30, paddingTop: 10 },
  catRow: { justifyContent: "space-between", marginBottom: 16 },
  catCard: {
    width: CARD_WIDTH,
    height: CARD_WIDTH * 1.3,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: "#1e293b",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 5,
  },
  catImage: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  catGradient: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.35)",
    justifyContent: "flex-end",
  },
  catInfo: {
    padding: 16,
    paddingBottom: 16,
  },
  catName: {
    fontSize: 18,
    fontWeight: "900",
    color: "#fff",
    textAlign: "right",
    marginBottom: 4,
    textShadowColor: "rgba(0,0,0,0.5)",
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  catCountRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "flex-start",
    gap: 8,
    opacity: 0.9,
  },
  catCountText: {
    fontSize: 12,
    color: "#fff",
    fontWeight: "600",
  },

  // Products grid
  listContent: { paddingHorizontal: 16, paddingBottom: 30, paddingTop: 12 },
  row: { justifyContent: "space-between", marginBottom: 0 },

  productCard: {
    width: PRODUCT_CARD_W,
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
  prodImgContainer: {
    width: "100%",
    height: PRODUCT_CARD_W * 0.9,
    backgroundColor: "#f8fafc",
    position: "relative",
  },
  prodImg: { width: "100%", height: "100%", resizeMode: "cover" },
  prodImgPlaceholder: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  stockBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  stockBadgeText: { color: "#fff", fontSize: 10, fontWeight: "bold" },

  prodInfo: { padding: 12 },
  prodName: {
    fontSize: 14,
    fontWeight: "700",
    textAlign: "right",
    lineHeight: 20,
    height: 40,
    marginBottom: 6,
  },
  prodFooter: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 4,
  },
  priceRow: { flexDirection: "row-reverse", alignItems: "baseline" },
  prodPrice: { fontSize: 18, fontWeight: "900", color: COLORS.primary },
  prodCurrency: { fontSize: 11, color: "#94a3b8", fontWeight: "600" },

  addBtn: {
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
  addBtnDisabled: {
    backgroundColor: "#cbd5e1",
    shadowOpacity: 0,
    elevation: 0,
  },

  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    marginTop: 60,
    gap: 12,
  },
  emptyText: { fontSize: 16, fontWeight: "600" },
});
