import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../store/useAuth";
import { useRouter } from "expo-router";
import client from "../../api/client";
import { COLORS } from "../../constants/theme";
import { useTheme } from "../../contexts/ThemeContext";

export default function OrdersScreen() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { token, user } = useAuth();
  const router = useRouter();
  const { colors, isDark } = useTheme();

  useEffect(() => {
    if (!token) {
      setLoading(false);
      return;
    }
    fetchOrders();
  }, [token]);

  const fetchOrders = async () => {
    try {
      const response = await client.get("/orders");
      setOrders(response.data);
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchOrders();
  };

  const getStatusInfo = (status: string) => {
    switch (status) {
      case "pending":
        return {
          label: "قيد المراجعة",
          color: "#f59e0b",
          icon: "time-outline",
          bg: isDark ? "#422006" : "#fef3c7",
        };
      case "approved":
        return {
          label: "تم التنفيذ",
          color: "#10b981",
          icon: "checkmark-circle-outline",
          bg: isDark ? "#052e16" : "#d1fae5",
        };
      case "rejected":
        return {
          label: "مرفوض",
          color: "#ef4444",
          icon: "close-circle-outline",
          bg: isDark ? "#450a0a" : "#fee2e2",
        };
      default:
        return {
          label: status,
          color: "#64748b",
          icon: "help-circle-outline",
          bg: isDark ? colors.card : "#f1f5f9",
        };
    }
  };

  // Not logged in state
  if (!token) {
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
          <Text style={styles.brandName}>طلباتي</Text>
        </View>
        <View style={styles.emptyState}>
          <View
            style={[
              styles.emptyCircle,
              { backgroundColor: isDark ? colors.card : "#f1f5f9" },
            ]}
          >
            <Ionicons
              name="lock-closed-outline"
              size={48}
              color={COLORS.primary}
            />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            يرجى تسجيل الدخول
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            لعرض طلباتك السابقة، يرجى تسجيل الدخول أولاً
          </Text>
          <TouchableOpacity
            style={styles.shopButton}
            onPress={() => router.push("/auth")}
          >
            <Text style={styles.shopButtonText}>تسجيل الدخول</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (loading && orders.length === 0) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={COLORS.primary} />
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
        <Text style={styles.brandName}>طلباتي</Text>
        <TouchableOpacity onPress={onRefresh}>
          <Ionicons name="refresh-outline" size={22} color={COLORS.primary} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={orders}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          <View style={styles.headerContainer}>
            <Text style={[styles.pageTitle, { color: colors.text }]}>
              سجل الطلبات
            </Text>
            <Text
              style={[styles.pageSubtitle, { color: colors.textSecondary }]}
            >
              {user ? `مرحباً ${user.name}، ` : ""}لديك {orders.length} طلب
            </Text>
          </View>
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => {
          const statusInfo = getStatusInfo(item.status);
          const formattedDate = new Date(item.created_at).toLocaleDateString(
            "ar-SA",
            { year: "numeric", month: "short", day: "numeric" }
          );

          return (
            <View
              style={[
                styles.card,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              {/* Card Header */}
              <View style={styles.cardHeader}>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: statusInfo.bg },
                  ]}
                >
                  <Ionicons
                    name={statusInfo.icon as any}
                    size={16}
                    color={statusInfo.color}
                    style={{ marginLeft: 4 }}
                  />
                  <Text
                    style={[styles.statusText, { color: statusInfo.color }]}
                  >
                    {statusInfo.label}
                  </Text>
                </View>
                <View style={styles.orderIdContainer}>
                  <Text
                    style={[
                      styles.orderIdLabel,
                      { color: colors.textSecondary },
                    ]}
                  >
                    رقم الطلب
                  </Text>
                  <Text style={[styles.orderIdValue, { color: colors.text }]}>
                    #{item.id}
                  </Text>
                </View>
              </View>

              <View style={styles.dateContainer}>
                <Ionicons
                  name="calendar-outline"
                  size={14}
                  color={colors.textSecondary}
                />
                <Text
                  style={[styles.dateText, { color: colors.textSecondary }]}
                >
                  {formattedDate}
                </Text>
              </View>

              <View
                style={[styles.divider, { backgroundColor: colors.border }]}
              />

              {/* Items List */}
              <View style={styles.itemsList}>
                {item.order_items?.map((orderItem: any, index: number) => (
                  <View key={index} style={styles.itemRow}>
                    <Text style={[styles.itemPrice, { color: colors.text }]}>
                      {orderItem.price} ر.ي
                    </Text>
                    <View style={styles.itemMain}>
                      <Text style={styles.itemQty}>x{orderItem.quantity}</Text>
                      <Text
                        style={[styles.itemName, { color: colors.text }]}
                        numberOfLines={1}
                      >
                        {orderItem.product?.name || "منتج غير متوفر"}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>

              <View
                style={[styles.divider, { backgroundColor: colors.border }]}
              />

              {/* Total Row */}
              <View style={styles.totalRow}>
                <View style={styles.totalPriceContainer}>
                  <Text style={styles.totalValue}>{item.total_price}</Text>
                  <Text
                    style={[
                      styles.totalCurrency,
                      { color: colors.textSecondary },
                    ]}
                  >
                    ريال
                  </Text>
                </View>
                <Text
                  style={[styles.totalLabel, { color: colors.textSecondary }]}
                >
                  الإجمالي النهائي
                </Text>
              </View>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <View
              style={[
                styles.emptyCircle,
                { backgroundColor: isDark ? colors.card : "#f1f5f9" },
              ]}
            >
              <Ionicons
                name="receipt-outline"
                size={48}
                color={COLORS.primary}
              />
            </View>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              لا توجد طلبات
            </Text>
            <Text
              style={[styles.emptySubtitle, { color: colors.textSecondary }]}
            >
              لم تقم بإجراء أي طلب من المخلافي حتى الآن
            </Text>
            <TouchableOpacity
              style={styles.shopButton}
              onPress={() => router.navigate("/")}
            >
              <Text style={styles.shopButtonText}>ابدأ التسوق الآن</Text>
            </TouchableOpacity>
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
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  brandName: { fontSize: 18, fontWeight: "900", color: COLORS.primary },

  listContent: { paddingHorizontal: 16, paddingBottom: 40 },

  headerContainer: { marginTop: 20, marginBottom: 16, alignItems: "flex-end" },
  pageTitle: { fontSize: 24, fontWeight: "bold", marginBottom: 4 },
  pageSubtitle: { fontSize: 14 },

  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
  },

  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  orderIdContainer: { alignItems: "flex-end" },
  orderIdLabel: { fontSize: 12, fontWeight: "600" },
  orderIdValue: { fontSize: 16, fontWeight: "bold" },

  statusBadge: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
  },
  statusText: { fontSize: 12, fontWeight: "bold" },

  dateContainer: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "flex-end",
    marginBottom: 12,
  },
  dateText: { fontSize: 13, marginRight: 4 },

  divider: { height: 1, marginVertical: 12 },

  itemsList: { paddingVertical: 4 },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  itemMain: {
    flexDirection: "row-reverse",
    alignItems: "center",
    flex: 1,
    justifyContent: "flex-start",
  },
  itemQty: {
    fontSize: 14,
    fontWeight: "bold",
    color: COLORS.secondary,
    marginLeft: 8,
  },
  itemName: { fontSize: 14, fontWeight: "500", textAlign: "right" },
  itemPrice: { fontSize: 15, fontWeight: "bold" },

  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 4,
  },
  totalLabel: { fontSize: 16, fontWeight: "600" },
  totalPriceContainer: { flexDirection: "row-reverse", alignItems: "baseline" },
  totalValue: { fontSize: 22, fontWeight: "900", color: COLORS.primary },
  totalCurrency: { fontSize: 14, marginRight: 4 },

  emptyState: { alignItems: "center", marginTop: 60 },
  emptyCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  emptyTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 8 },
  emptySubtitle: {
    fontSize: 14,
    textAlign: "center",
    marginBottom: 24,
    paddingHorizontal: 20,
  },
  shopButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  shopButtonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
