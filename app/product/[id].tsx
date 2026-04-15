import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Dimensions,
  FlatList,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import client, { BASE_URL } from "../../api/client";
import { useCart } from "../../store/useCart";
import { COLORS } from "../../constants/theme";
import { useTheme } from "../../contexts/ThemeContext";
import { useFavorites } from "../../store/useFavorites";
import { useUI } from "../../store/useUI";
import FavoriteButton from "../../components/FavoriteButton";
import * as Haptics from "expo-haptics";

const { width } = Dimensions.get("window");

export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { addItem } = useCart();
  const { toggleFavorite, isFavorited } = useFavorites();
  const { showToast } = useUI();
  const { colors } = useTheme();

  const [product, setProduct] = useState<any>(null);
  const [related, setRelated] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setLoading(true);
    setProduct(null);
    fetchProduct();
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const fetchProduct = async () => {
    try {
      const res = await client.get(`/products/${id}`);
      setProduct(res.data.product);
      setRelated(res.data.related || []);
    } catch (e) {
      console.error(e);
    } finally {
      setTimeout(() => setLoading(false), 200); // Small delay for smoother feel
    }
  };

  const getImageUrl = (url: string | null) => {
    if (!url) return null;
    const cleanPath = url.replace(/^https?:\/\/[^/]+/, "");
    return `${BASE_URL}${cleanPath}`;
  };

  const handleAddToCart = () => {
    if (!product) return;
    const finalQty = Math.max(1, Math.min(product.stock, qty));
    addItem({
      product_id: product.id,
      name: product.name,
      price: parseFloat(product.price),
      quantity: finalQty,
      image_url: product.image_url,
      currency_symbol: product.currency_symbol || 'ر.ي'
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    showToast({ message: "تمت الإضافة للسلة بنجاح! 🛒" });
  };

  const handleQtyChange = (text: string) => {
    const parsed = parseInt(text.replace(/[^0-9]/g, ""));
    if (isNaN(parsed) || parsed < 1) {
      setQty(1);
    } else {
      setQty(Math.min(product.stock, parsed));
    }
  };

  const onScroll = (event: any) => {
    const slideSize = event.nativeEvent.layoutMeasurement.width;
    const index = event.nativeEvent.contentOffset.x / slideSize;
    const roundIndex = Math.round(index);
    if (roundIndex !== activeIndex) {
      setActiveIndex(roundIndex);
    }
  };

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Ionicons name="alert-circle-outline" size={64} color="#cbd5e1" />
        <Text style={{ color: colors.textSecondary, marginTop: 12 }}>
          المنتج غير متاح
        </Text>
      </View>
    );
  }

  const isOutOfStock = product.stock === 0;
  
  // Sanitize gallery data: filter nulls and ensure it's a valid list
  const galleryData = (Array.isArray(product.images) && product.images.length > 0 
    ? product.images 
    : [product.image_url]).filter(item => item !== null && item !== undefined);

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      {/* Floating Back Button */}
      <View style={styles.topFloating}>
        <TouchableOpacity
          style={[styles.floatingBtn, { backgroundColor: colors.card }]}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-forward" size={22} color={colors.text} />
        </TouchableOpacity>
        
        <FavoriteButton 
          product={product} 
          style={styles.floatingBtn}
          size={22}
        />
      </View>

      <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
        {/* Product Image Gallery */}
        <View style={styles.imageSection}>
          <FlatList
            data={galleryData}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            snapToAlignment="center"
            decelerationRate="fast"
            onScroll={onScroll}
            scrollEventThrottle={16}
            renderItem={({ item }) => {
              if (!item) return null;
              const url = getImageUrl(typeof item === 'string' ? item : (item as any).url);
              return (
                <View style={styles.slide}>
                  {url ? (
                    <Image source={{ uri: url }} style={styles.productImage} />
                  ) : (
                    <View style={[styles.productImage, styles.imagePlaceholder]}>
                      <Ionicons name="image-outline" size={64} color="#cbd5e1" />
                    </View>
                  )}
                </View>
              );
            }}
            keyExtractor={(_, index) => index.toString()}
            ListEmptyComponent={
                <View style={styles.slide}>
                    <View style={[styles.productImage, styles.imagePlaceholder]}>
                        <Ionicons name="image-outline" size={64} color="#cbd5e1" />
                    </View>
                </View>
            }
          />

          {/* Pagination Indicators */}
          {galleryData.length > 1 && (
            <View style={styles.pagination}>
              {galleryData.map((_, i) => (
                <View
                  key={i}
                  style={[
                    styles.paginationDot,
                    {
                      backgroundColor: i === activeIndex ? COLORS.primary : "#e2e8f0",
                      width: i === activeIndex ? 20 : 8,
                    },
                  ]}
                />
              ))}
            </View>
          )}

          <View
            style={[
              styles.stockBadge,
              { backgroundColor: isOutOfStock ? "#ef4444" : "#10b981" },
            ]}
          >
            <Text style={styles.stockText}>
              {isOutOfStock ? "غير متوفر" : "متوفر"}
            </Text>
          </View>
        </View>

        {/* Product Info */}
        <View style={[styles.infoSection, { backgroundColor: colors.card }]}>
          {product.category_name && (
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryText}>{product.category_name}</Text>
            </View>
          )}

          <Text style={[styles.productName, { color: colors.text }]}>
            {product.name}
          </Text>

          <View style={styles.priceRow}>
            <Text style={[styles.price, { color: COLORS.primary }]}>{product.price}</Text>
            <Text style={[styles.currency, { color: colors.textSecondary }]}> {product.currency_symbol || 'ر.ي'}</Text>
            <Text style={[styles.unit, { color: colors.textSecondary }]}> / {product.unit_name || 'قطعة'}</Text>
          </View>

          {/* Info Tags */}
          <View style={[styles.infoRow, { borderColor: colors.border }]}>
            <View style={styles.tagItem}>
              <Ionicons name="cube-outline" size={18} color={COLORS.primary} />
              <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>
                {product.stock} {product.unit_name || 'قطعة'} متوفرة
              </Text>
            </View>
          </View>

          {product.description && (
            <View style={styles.descSection}>
              <Text style={[styles.descTitle, { color: colors.text }]}>
                وصف المنتج
              </Text>
              <Text style={[styles.descText, { color: colors.textSecondary }]}>
                {product.description}
              </Text>
            </View>
          )}
        </View>

        {/* Related Products */}
        {related.length > 0 && (
          <View style={styles.relatedSection}>
            <Text style={[styles.relatedTitle, { color: colors.text }]}>
              منتجات مشابهة
            </Text>
            <FlatList
              horizontal
              showsHorizontalScrollIndicator={false}
              data={related}
              keyExtractor={(item) => item.id.toString()}
              contentContainerStyle={{ paddingHorizontal: 16, gap: 12 }}
              renderItem={({ item }) => {
                const img = getImageUrl(item.image_url);
                return (
                  <TouchableOpacity
                    style={[
                      styles.relatedCard,
                      { backgroundColor: colors.card },
                    ]}
                    onPress={() => router.push(`/product/${item.id}` as any)}
                    activeOpacity={0.8}
                  >
                    {img ? (
                      <Image
                        source={{ uri: img }}
                        style={styles.relatedImage}
                      />
                    ) : (
                      <View
                        style={[styles.relatedImage, styles.imagePlaceholder]}
                      >
                        <Ionicons
                          name="image-outline"
                          size={24}
                          color="#cbd5e1"
                        />
                      </View>
                    )}
                    <Text
                      style={[styles.relatedName, { color: colors.text }]}
                      numberOfLines={1}
                    >
                      {item.name}
                    </Text>
                    <Text style={styles.relatedPrice}>{item.price} {product.currency_symbol || 'ر.ي'}</Text>
                  </TouchableOpacity>
                );
              }}
            />
          </View>
        )}

        <View style={{ height: 120 }} />
      </ScrollView>

      {/* Fixed Bottom Bar */}
      {!isOutOfStock && (
        <View
          style={[
            styles.bottomBar,
            { backgroundColor: colors.card, borderTopColor: colors.border },
          ]}
        >
          {/* Quantity */}
          <View style={styles.qtyRow}>
            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => setQty((q) => Math.max(1, q - 1))}
            >
              <Ionicons name="remove" size={20} color={COLORS.primary} />
            </TouchableOpacity>
            
            <TextInput
              style={[styles.qtyInput, { color: colors.text, backgroundColor: colors.background }]}
              value={qty.toString()}
              onChangeText={handleQtyChange}
              keyboardType="number-pad"
              textAlign="center"
              maxLength={4}
            />

            <TouchableOpacity
              style={styles.qtyBtn}
              onPress={() => setQty((q) => Math.min(product.stock, q + 1))}
            >
              <Ionicons name="add" size={20} color={COLORS.primary} />
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={styles.addToCartBtn}
            onPress={handleAddToCart}
          >
            <Ionicons name="cart" size={20} color="#fff" />
            <Text style={styles.addToCartText}>أضف للسلة</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },

  topFloating: {
    position: "absolute",
    top: 50,
    left: 16,
    right: 16,
    zIndex: 10,
    flexDirection: 'row-reverse',
    justifyContent: 'space-between',
  },
  floatingBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },

  imageSection: {
    width,
    height: width,
    backgroundColor: "#fff",
    position: "relative",
  },
  slide: { width, height: width },
  productImage: { width: "100%", height: "100%", resizeMode: "contain" },
  imagePlaceholder: {
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#f1f5f9",
  },
  pagination: {
    position: "absolute",
    bottom: 20,
    left: 0,
    right: 0,
    flexDirection: "row-reverse",
    justifyContent: "center",
    alignItems: "center",
    gap: 6,
  },
  paginationDot: {
    height: 6,
    borderRadius: 3,
  },
  stockBadge: {
    position: "absolute",
    top: 20,
    left: 20,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  stockText: { color: "#fff", fontSize: 12, fontWeight: "bold" },

  infoSection: {
    padding: 24,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    marginTop: -30,
    minHeight: 400,
  },
  categoryBadge: {
    alignSelf: 'flex-end',
    backgroundColor: 'rgba(56, 189, 248, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
    marginBottom: 12,
  },
  categoryText: { color: COLORS.primary, fontSize: 12, fontWeight: "700" },
  productName: {
    fontSize: 24,
    fontWeight: "900",
    textAlign: "right",
    marginBottom: 12,
  },
  priceRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    marginBottom: 24,
  },
  price: { fontSize: 28, fontWeight: "900" },
  currency: { fontSize: 16, fontWeight: "700", marginLeft: 4 },
  unit: { fontSize: 14, fontWeight: "600", color: "#64748b" },

  infoRow: {
    flexDirection: "row-reverse",
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    marginBottom: 24,
  },
  tagItem: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 8,
  },
  infoLabel: { fontSize: 14, fontWeight: "600" },

  descSection: { marginBottom: 24 },
  descTitle: {
    fontSize: 18,
    fontWeight: "800",
    textAlign: "right",
    marginBottom: 8,
  },
  descText: {
    fontSize: 15,
    lineHeight: 24,
    textAlign: "right",
  },

  relatedSection: { marginTop: 8 },
  relatedTitle: {
    fontSize: 18,
    fontWeight: "800",
    textAlign: "right",
    paddingHorizontal: 24,
    marginBottom: 16,
  },
  relatedCard: {
    width: 140,
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: "#f1f5f9",
  },
  relatedImage: { width: "100%", height: 100, borderRadius: 12, marginBottom: 8 },
  relatedName: { fontSize: 13, fontWeight: "700", textAlign: "right", marginBottom: 4 },
  relatedPrice: { fontSize: 12, color: COLORS.primary, fontWeight: "900", textAlign: "right" },

  bottomBar: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 24,
    paddingBottom: Platform.OS === "ios" ? 40 : 24,
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    elevation: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -10 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  qtyRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderRadius: 16,
    padding: 4,
  },
  qtyBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  qtyInput: {
    width: 40,
    fontSize: 16,
    fontWeight: "bold",
  },
  addToCartBtn: {
    flex: 1,
    height: 52,
    backgroundColor: COLORS.primary,
    borderRadius: 16,
    marginRight: 16,
    flexDirection: "row-reverse",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
  },
  addToCartText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
