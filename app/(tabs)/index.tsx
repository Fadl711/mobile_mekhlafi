import React, { useEffect, useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Image,
  TouchableOpacity,
  TextInput,
  Dimensions,
  Animated,
  ImageSourcePropType,
  RefreshControl,
  Modal,
  LayoutAnimation,
  Platform,
  UIManager,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import client, { BASE_URL } from "../../api/client";
import { useCart } from "../../store/useCart";
import { COLORS } from "../../constants/theme";
import { useRouter } from "expo-router";
import { useNavigation, DrawerActions } from "@react-navigation/native";
import { useTheme } from "../../contexts/ThemeContext";
import { useFavorites } from "../../store/useFavorites";
import { useUI } from "../../store/useUI";
import { useAuth } from "../../store/useAuth";
import FavoriteButton from "../../components/FavoriteButton";
import ProductCard from "../../components/ProductCard";
import * as Haptics from "expo-haptics";

const LOGO = require("../../assets/images/logo/mekhlafi.jpg");

const { width } = Dimensions.get("window");
const CARD_WIDTH = width / 2 - 24;

// LayoutAnimation is handled automatically in the New Architecture

// Local banner images generated for Al-Mekhlafi
const BANNER_DATA: {
  id: string;
  image: ImageSourcePropType;
  title: string;
  subtitle: string;
}[] = [
  {
    id: "1",
    image: require("../../assets/images/banners/poultry.png"),
    title: "لحوم ودواجن مجمدة",
    subtitle: "أفضل جودة للبيع بالجملة والتجزئة",
  },
  {
    id: "2",
    image: require("../../assets/images/banners/dairy.png"),
    title: "أجبان وألبان مستوردة",
    subtitle: "نخبة الأجبان والزبدة العالمية",
  },
  {
    id: "3",
    image: require("../../assets/images/banners/groceries.png"),
    title: "مواد غذائية استهلاكية",
    subtitle: "أرز، سكر، زيوت بأفضل الأسعار",
  },
];

const SORT_OPTIONS = [
  { id: "latest", label: "الأحدث", icon: "time-outline" },
  { id: "cheapest", label: "الأرخص", icon: "arrow-down-outline" },
  { id: "expensive", label: "الأغلى", icon: "arrow-up-outline" },
  { id: "name", label: "الاسم", icon: "text-outline" },
];

export default function ProductsScreen() {
  const [products, setProducts] = useState<any[]>([]);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeCategory, setActiveCategory] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState("latest");
  const [showSortModal, setShowSortModal] = useState(false);
  const { addItem } = useCart();
  const { toggleFavorite, isFavorited, fetchFavorites } = useFavorites();
  const { showToast } = useUI();
  const router = useRouter();
  const navigation = useNavigation();
  const { colors, isDark } = useTheme();
  const scrollX = useRef(new Animated.Value(0)).current;
  const bannerRef = useRef<FlatList>(null);
  const [activeBanner, setActiveBanner] = useState(0);
  const { token: authToken } = useAuth();
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    fetchData(authToken);
    const interval = setInterval(() => {
      setActiveBanner((prev) => {
        const next = (prev + 1) % BANNER_DATA.length;
        bannerRef.current?.scrollToIndex({ index: next, animated: true });
        return next;
      });
    }, 4000);
    return () => clearInterval(interval);
  }, [authToken]);

  // Filter & sort products whenever search/category/sort changes
  useEffect(() => {
    let filtered = [...allProducts];

    // Filter by category
    if (activeCategory !== null) {
      filtered = filtered.filter((p) => p.category_id === activeCategory);
    }

    // Filter by search
    if (searchQuery.trim()) {
      const q = searchQuery.trim().toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q)
      );
    }

    // Sort
    switch (sortBy) {
      case "cheapest":
        filtered.sort((a, b) => parseFloat(a.price) - parseFloat(b.price));
        break;
      case "expensive":
        filtered.sort((a, b) => parseFloat(b.price) - parseFloat(a.price));
        break;
      case "name":
        filtered.sort((a, b) =>
          (a.name || "").localeCompare(b.name || "", "ar")
        );
        break;
      default: // latest
        filtered.sort((a, b) => b.id - a.id);
    }

    setProducts(filtered);
  }, [allProducts, activeCategory, searchQuery, sortBy]);

  const fetchData = async (token: string | null) => {
    try {
      const isGuest = !token;

      // 1. Fetch Public Data (Always)
      const publicPromises = [
        client.get("/products"),
        client.get("/categories"),
      ];

      // 2. Fetch Protected Data (Only if logged in)
      const protectedPromises = !isGuest ? [
        client.get("/notifications"),
        fetchFavorites()
      ] : [Promise.resolve({ data: { unread_count: 0 } }), Promise.resolve()];

      const [prodRes, catRes, notifRes] = await Promise.all([
        ...publicPromises,
        protectedPromises[0]
      ]);

      setAllProducts(prodRes.data);
      setProducts(prodRes.data);
      setCategories(catRes.data);
      
      if (notifRes && notifRes.data) {
        setUnreadCount(notifRes.data.unread_count || 0);
      }
    } catch (err) {
      console.error("Home fetchData error:", err);
      // Even if notifications/favorites fail, we want to try to keep products showing
      // (The Axios interceptor handles global 401s, but here we prevent a crash)
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    fetchData(authToken);
  }, [authToken]);

  const handleAddToCart = (item: any) => {
    addItem({
      product_id: item.id,
      name: item.name,
      price: parseFloat(item.price),
      quantity: 1,
      image_url: item.image_url,
      currency_symbol: item.currency_symbol || 'ر.ي'
    });
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    showToast({ message: `تمت إضافة المادة للسلة بنجاح! 🛒` });
  };

  const getImageUrl = (url: string | null) => {
    if (!url) return null;
    const cleanPath = url.replace(/^https?:\/\/[^/]+/, "");
    return `${BASE_URL}${cleanPath}`;
  };

  const isNewProduct = (createdAt: string) => {
    const diff = Date.now() - new Date(createdAt).getTime();
    return diff < 3 * 24 * 60 * 60 * 1000; // 3 days
  };

  const renderHeader = () => (
    <View style={styles.headerContent}>
      {/* Search Bar & Filter hidden temporarily */}
      {/* <View style={styles.searchContainer}>
        <View
          style={[
            styles.searchBox,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Ionicons name="search" size={20} color={colors.textSecondary} />
          <TextInput
            style={[styles.searchInput, { color: colors.text }]}
            placeholder="ابحث عن المنتجات..."
            placeholderTextColor={colors.textSecondary}
            textAlign="right"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <Ionicons
                name="close-circle"
                size={20}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          )}
        </View>
        <TouchableOpacity
          style={styles.filterButton}
          onPress={() => setShowSortModal(true)}
        >
          <Ionicons name="options" size={22} color="#fff" />
        </TouchableOpacity>
      </View> */}

      {/* Banner Carousel with Auto-scroll */}
      <View style={styles.carouselContainer}>
        <Animated.FlatList
          ref={bannerRef}
          data={BANNER_DATA}
          keyExtractor={(item) => item.id}
          horizontal
          pagingEnabled
          inverted
          showsHorizontalScrollIndicator={false}
          snapToAlignment="center"
          decelerationRate="fast"
          getItemLayout={(_, index) => ({
            length: width - 32,
            offset: (width - 32) * index,
            index,
          })}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { x: scrollX } } }],
            { useNativeDriver: false }
          )}
          onMomentumScrollEnd={(e) => {
            const index = Math.round(
              e.nativeEvent.contentOffset.x / (width - 32)
            );
            setActiveBanner(index);
          }}
          renderItem={({ item }) => (
            <View style={styles.bannerSlide}>
              <Image source={item.image} style={styles.bannerImage} />
              <View style={styles.bannerGradient}>
                <Text style={styles.bannerTitle}>{item.title}</Text>
                <Text style={styles.bannerSubtitle}>{item.subtitle}</Text>
                <TouchableOpacity style={styles.bannerButton}>
                  <Text style={styles.bannerButtonText}>تسوق الآن</Text>
                  <Ionicons name="arrow-back" size={16} color="#fff" />
                </TouchableOpacity>
              </View>
            </View>
          )}
        />
        {/* Dots Indicator */}
        <View style={styles.dotsContainer}>
          {BANNER_DATA.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, activeBanner === i && styles.dotActive]}
            />
          ))}
        </View>
      </View>

      {/* Categories */}
      <View
        style={[
          styles.categoriesSection,
          {
            borderBottomColor: isDark ? "#334155" : "#e2e8f0",
          },
        ]}
      >
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            القسم
          </Text>
        </View>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={[
            {
              id: null,
              name: "الكل",
              image_url: null,
              products_count: allProducts.length,
            },
            ...categories,
          ]}
          keyExtractor={(item) => (item.id ?? "all").toString()}
          contentContainerStyle={styles.categoriesList}
          renderItem={({ item }) => {
            const isActive = activeCategory === item.id;
            const catImageUrl = getImageUrl(item.image_url);
            return (
              <TouchableOpacity
                style={styles.categoryContainer}
                onPress={() => {
                  setActiveCategory(item.id);
                  try {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  } catch {}
                }}
                activeOpacity={0.7}
              >
                <View
                  style={[
                    styles.categoryIconCircle,
                    {
                      backgroundColor: isActive ? "#fff" : "#f1f5f9",
                      borderWidth: isActive ? 2 : 0,
                      borderColor: COLORS.primary,
                    },
                  ]}
                >
                  {catImageUrl ? (
                    <Image
                      source={{ uri: catImageUrl }}
                      style={styles.categoryImage}
                    />
                  ) : (
                    <Ionicons
                      name={item.id === null ? "apps" : "grid-outline"}
                      size={24}
                      color={COLORS.primary}
                    />
                  )}
                </View>
                <Text
                  style={[
                    styles.categoryText,
                    { color: isActive ? COLORS.primary : colors.text },
                    isActive && styles.categoryTextActive,
                  ]}
                  numberOfLines={1}
                >
                  {item.name}
                </Text>
              </TouchableOpacity>
            );
          }}
        />
      </View>

      {/* Results header */}
      <View style={[styles.sectionHeader, { marginTop: 12 }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {activeCategory !== null
            ? categories.find((c: any) => c.id === activeCategory)?.name ||
              "المنتجات"
            : "أحدث المنتجات"}
        </Text>
      </View>
    </View>
  );

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Image
          source={LOGO}
          style={{ width: 80, height: 80, borderRadius: 16, marginBottom: 16 }}
        />
        <ActivityIndicator size="large" color={COLORS.primary} />
        <Text
          style={{ color: colors.textSecondary, marginTop: 12, fontSize: 14 }}
        >
          جاري تحميل المنتجات...
        </Text>
      </View>
    );
  }

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      {/* Top App Bar */}
      <View
        style={[
          styles.appBar,
          { backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        <TouchableOpacity
          onPress={() => navigation.dispatch(DrawerActions.openDrawer())}
        >
          <Ionicons name="menu" size={26} color={COLORS.primary} />
        </TouchableOpacity>
        
        <View style={styles.appBarRight}>
          <Text style={[styles.greetingText, { color: colors.textSecondary }]}>
            مرحباً بك في
          </Text>
          <Text style={styles.brandName}>المخلافي للتجارة والتبريد</Text>
        </View>

        <View style={{ flexDirection: 'row-reverse', alignItems: 'center', gap: 12 }}>
            <TouchableOpacity 
                style={styles.notificationHeaderBtn}
                onPress={() => router.push("/notifications" as any)}
            >
                <Ionicons name="notifications-outline" size={24} color={COLORS.primary} />
                {unreadCount > 0 && (
                    <View style={styles.badgeContainer}>
                        <Text style={styles.badgeText}>{unreadCount}</Text>
                    </View>
                )}
            </TouchableOpacity>
            <Image source={LOGO} style={styles.logoImage} />
        </View>
      </View>

      <FlatList
        data={products}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={renderHeader}
        numColumns={2}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        renderItem={({ item }) => (
          <ProductCard
            item={item}
            colors={colors}
            isDark={isDark}
            onPress={() => router.push(`/product/${item.id}` as any)}
            onAddToCart={handleAddToCart}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View
              style={[
                styles.emptyCircle,
                { backgroundColor: isDark ? colors.card : "#f1f5f9" },
              ]}
            >
              <Ionicons name="cube-outline" size={48} color={COLORS.primary} />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              {searchQuery ? "لا توجد نتائج" : "لا توجد منتجات حالياً"}
            </Text>
            <Text
              style={[styles.emptySubtitle, { color: colors.textSecondary }]}
            >
              {searchQuery
                ? `لم يتم العثور على منتجات تطابق "${searchQuery}"`
                : "سيتم إضافة المنتجات قريباً، تابعنا!"}
            </Text>
          </View>
        }
      />

      {/* Sort Modal */}
      <Modal
        visible={showSortModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowSortModal(false)}
      >
        <TouchableOpacity
          style={styles.modalOverlay}
          activeOpacity={1}
          onPress={() => setShowSortModal(false)}
        >
          <View style={[styles.modalContent, { backgroundColor: colors.card }]}>
            <View style={styles.modalHandle} />
            <Text style={[styles.modalTitle, { color: colors.text }]}>
              ترتيب حسب
            </Text>
            {SORT_OPTIONS.map((opt) => (
              <TouchableOpacity
                key={opt.id}
                style={[
                  styles.sortOption,
                  sortBy === opt.id && {
                    backgroundColor: isDark ? "#334155" : "#eef2ff",
                  },
                ]}
                onPress={() => {
                  setSortBy(opt.id);
                  setShowSortModal(false);
                }}
              >
                <Ionicons
                  name={opt.icon as any}
                  size={20}
                  color={
                    sortBy === opt.id ? COLORS.primary : colors.textSecondary
                  }
                />
                <Text
                  style={[
                    styles.sortOptionText,
                    { color: sortBy === opt.id ? COLORS.primary : colors.text },
                  ]}
                >
                  {opt.label}
                </Text>
                {sortBy === opt.id && (
                  <Ionicons
                    name="checkmark-circle"
                    size={20}
                    color={COLORS.primary}
                  />
                )}
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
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
  safeArea: { flex: 1 },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  appBar: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  appBarRight: { alignItems: "flex-end" },
  greetingText: { fontSize: 12, fontWeight: "500" },
  brandName: {
    fontSize: 18,
    fontWeight: "900",
    color: COLORS.primary,
    marginTop: 2,
  },
  logoImage: {
    width: 48,
    height: 48,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "#f1f5f9",
  },
  notificationHeaderBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#f8fafc",
    justifyContent: "center",
    alignItems: "center",
    position: 'relative',
  },
  badgeContainer: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#ef4444',
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: '#fff',
  },
  badgeText: {
    color: '#fff',
    fontSize: 9,
    fontWeight: 'bold',
  },

  headerContent: { paddingBottom: 8 },

  searchContainer: {
    flexDirection: "row-reverse",
    paddingHorizontal: 16,
    marginTop: 16,
    gap: 10,
  },
  searchBox: {
    flex: 1,
    flexDirection: "row-reverse",
    alignItems: "center",
    borderWidth: 1.5,
    borderRadius: 14,
    paddingHorizontal: 14,
    height: 50,
  },
  searchInput: {
    flex: 1,
    height: "100%",
    marginRight: 10,
    fontSize: 15,
  },
  filterButton: {
    width: 50,
    height: 50,
    backgroundColor: COLORS.primary,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 5,
  },

  carouselContainer: { marginTop: 20, height: 190, position: "relative" },
  bannerSlide: {
    width: width - 32,
    height: 180,
    marginHorizontal: 16,
    borderRadius: 20,
    overflow: "hidden",
    backgroundColor: "#1e293b",
  },
  bannerImage: { width: "100%", height: "100%", resizeMode: "cover" },
  bannerGradient: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "flex-end",
    paddingHorizontal: 25,
  },
  bannerTitle: {
    fontSize: 24,
    fontWeight: "900",
    color: "#fff",
    textAlign: "right",
    marginBottom: 4,
  },
  bannerSubtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.9)",
    textAlign: "right",
    marginBottom: 20,
  },
  bannerButton: {
    backgroundColor: COLORS.primary,
    flexDirection: "row-reverse",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: "center",
    gap: 8,
  },
  bannerButtonText: { color: "#fff", fontSize: 13, fontWeight: "bold" },
  dotsContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: 8,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#cbd5e1",
    marginHorizontal: 4,
  },
  dotActive: { backgroundColor: COLORS.primary, width: 24 },

  categoriesSection: {
    marginTop: 0,
    marginBottom: 0,
    paddingVertical: 4,
    borderBottomWidth: 1,
  },
  sectionHeader: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "baseline",
    paddingHorizontal: 20,
    marginBottom: 4,
  },
  sectionTitle: { fontSize: 15, fontWeight: "bold" },

  categoriesList: { paddingHorizontal: 16, gap: 14, paddingBottom: 10 },
  categoryContainer: { alignItems: "center", width: 70 },
  categoryIconCircle: {
    width: 68,
    height: 68,
    borderRadius: 24, // Squircle style instead of full circle
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
    overflow: "hidden",
    backgroundColor: "#f1f5f9", // Light gray background like the image
  },
  categoryImage: { width: "100%", height: "100%", resizeMode: "cover" },
  categoryText: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
  },
  categoryTextActive: { fontWeight: "bold" },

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
  imagePlaceholder: { flex: 1, justifyContent: "center", alignItems: "center" },
  badge: {
    position: "absolute",
    top: 10,
    left: 10,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 10,
  },
  badgeText: { color: "#fff", fontSize: 10, fontWeight: "bold" },
  newBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "#8b5cf6",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  newBadgeText: { color: "#fff", fontSize: 10, fontWeight: "bold" },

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

  emptyState: { alignItems: "center", justifyContent: "center", marginTop: 50 },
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
    paddingHorizontal: 30,
  },

  // Sort Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
  },
  modalHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#cbd5e1",
    alignSelf: "center",
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "right",
    marginBottom: 16,
  },
  sortOption: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginBottom: 4,
  },
  sortOptionText: {
    fontSize: 15,
    fontWeight: "600",
    flex: 1,
    textAlign: "right",
  },
});
