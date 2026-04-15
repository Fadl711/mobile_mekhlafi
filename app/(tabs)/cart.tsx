import React, { useMemo } from "react";
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  Alert,
  TextInput,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useCart } from "../../store/useCart";
import { useAuth } from "../../store/useAuth";
import { useRouter } from "expo-router";
import client from "../../api/client";
import { COLORS } from "../../constants/theme";
import { useTheme } from "../../contexts/ThemeContext";
import * as Haptics from "expo-haptics";

export default function CartScreen() {
  const { items, removeItem, updateQuantity, clearCart } = useCart();
  const { token } = useAuth();
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const totalAmount = useMemo(() => {
    return items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }, [items]);

  const handleCheckout = async () => {
    if (!token) {
      Alert.alert("مطلوب تسجيل الدخول", "يرجى تسجيل الدخول لإتمام الطلب", [
        { text: "إلغاء", style: "cancel" },
        { text: "تسجيل الدخول", onPress: () => router.push("/auth") },
      ]);
      return;
    }

    try {
      const payload = {
        items: items.map((i) => ({
          product_id: i.product_id,
          quantity: i.quantity,
        })),
      };

      await client.post("/orders", payload);
      try {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {}

      Alert.alert("🎉 نجاح", "تم استلام طلبك بنجاح وهو قيد المراجعة.");
      clearCart();
      router.push("/(tabs)/orders");
    } catch (error: any) {
      console.error(error);
      const msg =
        error.response?.data?.error ||
        error.response?.data?.message ||
        "حدث خطأ أثناء إرسال الطلب.";
      Alert.alert("خطأ", msg);
    }
  };

  if (items.length === 0) {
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
          <Text style={styles.brandName}>السلة</Text>
        </View>
        <View style={styles.emptyState}>
          <View
            style={[
              styles.emptyCircle,
              { backgroundColor: isDark ? colors.card : "#f1f5f9" },
            ]}
          >
            <Ionicons name="cart-outline" size={64} color={COLORS.primary} />
          </View>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>
            سلتك فارغة تماماً
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>
            تصفح منتجات المخلافي وأضف ما يعجبك إلى السلة!
          </Text>
          <TouchableOpacity
            style={styles.shopButton}
            onPress={() => router.navigate("/")}
          >
            <Text style={styles.shopButtonText}>العودة للتسوق</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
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
        <Text style={styles.brandName}>السلة</Text>
        <TouchableOpacity
          style={[
            styles.clearButton,
            { backgroundColor: isDark ? "#451a1a" : "#fee2e2" },
          ]}
          onPress={() =>
            Alert.alert("تأكيد", "هل تريد إفراغ السلة؟", [
              { text: "لا" },
              { text: "نعم", onPress: clearCart, style: "destructive" },
            ])
          }
        >
          <Ionicons name="trash-outline" size={20} color="#ef4444" />
        </TouchableOpacity>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.product_id.toString()}
        contentContainerStyle={styles.listContainer}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.headerContainer}>
            <Text style={[styles.pageTitle, { color: colors.text }]}>
              سلة المشتريات
            </Text>
            <Text
              style={[styles.pageSubtitle, { color: colors.textSecondary }]}
            >
              لديك {items.length} {items.length === 1 ? "منتج" : "منتجات"} في
              سلتك
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View
            style={[
              styles.card,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <View style={styles.cardInfo}>
              <Text
                style={[styles.title, { color: colors.text }]}
                numberOfLines={2}
              >
                {item.name}
              </Text>
              <Text style={styles.price}>{item.price} ر.ي</Text>
            </View>

            <View
              style={[styles.actionsRow, { borderTopColor: colors.border }]}
            >
              {/* Quantity Controls */}
              <View
                style={[
                  styles.qtyContainer,
                  {
                    backgroundColor: isDark ? colors.background : "#f8fafc",
                    borderColor: colors.border,
                  },
                ]}
              >
                <TouchableOpacity
                  onPress={() =>
                    updateQuantity(item.product_id, item.quantity + 1)
                  }
                  style={styles.qtyBtn}
                >
                  <Ionicons name="add" size={18} color={COLORS.primary} />
                </TouchableOpacity>

                <TextInput
                  style={[styles.qtyInput, { color: colors.text }]}
                  value={item.quantity.toString()}
                  onChangeText={(text) => {
                    const val = parseInt(text.replace(/[^0-9]/g, ""));
                    updateQuantity(item.product_id, isNaN(val) ? 1 : val);
                  }}
                  keyboardType="number-pad"
                  textAlign="center"
                  maxLength={4}
                />

                <TouchableOpacity
                  onPress={() =>
                    updateQuantity(item.product_id, item.quantity - 1)
                  }
                  style={styles.qtyBtn}
                  disabled={item.quantity <= 1}
                >
                  <Ionicons
                    name="remove"
                    size={18}
                    color={item.quantity <= 1 ? "#cbd5e1" : COLORS.primary}
                  />
                </TouchableOpacity>
              </View>

              {/* Total Card Item Price */}
              <View style={{ flex: 1, alignItems: "center" }}>
                <Text
                  style={[styles.itemTotal, { color: colors.textSecondary }]}
                >
                  الإجمالي: {(item.price * item.quantity).toFixed(0)} ر.ي
                </Text>
              </View>

              {/* Remove Button */}
              <TouchableOpacity
                onPress={() => removeItem(item.product_id)}
                style={styles.removeBtn}
              >
                <Ionicons
                  name="close-circle-outline"
                  size={24}
                  color="#ef4444"
                />
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      {/* Floating Checkout Footer */}
      <View
        style={[
          styles.footer,
          { backgroundColor: colors.card, borderTopColor: colors.border },
        ]}
      >
        <View style={styles.totalContainer}>
          <Text style={[styles.totalLabel, { color: colors.textSecondary }]}>
            المجموع الإجمالي
          </Text>
          <View style={styles.totalPriceRow}>
            <Text style={styles.totalValue}>{totalAmount.toFixed(0)}</Text>
            <Text
              style={[styles.totalCurrency, { color: colors.textSecondary }]}
            >
              ريال
            </Text>
          </View>
        </View>
        <TouchableOpacity
          style={styles.checkoutBtn}
          onPress={handleCheckout}
          activeOpacity={0.8}
        >
          <Text style={styles.checkoutBtnText}>إتمام الطلب الآن</Text>
          <Ionicons name="arrow-back" size={20} color="#fff" />
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  appBar: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  brandName: { fontSize: 18, fontWeight: "900", color: COLORS.primary },
  clearButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },

  listContainer: { paddingHorizontal: 16, paddingBottom: 180 },

  headerContainer: { marginTop: 20, marginBottom: 16, alignItems: "flex-end" },
  pageTitle: { fontSize: 24, fontWeight: "bold", marginBottom: 4 },
  pageSubtitle: { fontSize: 14 },

  card: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
    borderWidth: 1,
  },
  cardInfo: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 16,
  },
  title: {
    fontSize: 15,
    fontWeight: "bold",
    flex: 1,
    textAlign: "right",
    marginLeft: 16,
  },
  price: { fontSize: 16, color: COLORS.primary, fontWeight: "900" },

  actionsRow: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    paddingTop: 12,
  },
  qtyContainer: {
    flexDirection: "row-reverse",
    alignItems: "center",
    borderRadius: 8,
    borderWidth: 1,
  },
  qtyBtn: { paddingHorizontal: 12, paddingVertical: 8 },
  qtyInput: {
    fontSize: 16,
    fontWeight: "bold",
    width: 50,
    height: 36,
    padding: 0,
  },

  itemTotal: { fontSize: 13, fontWeight: "700" },
  removeBtn: { padding: 4 },

  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 30,
    borderTopWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 10,
  },
  totalContainer: {
    flexDirection: "row-reverse",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  totalLabel: { fontSize: 16, fontWeight: "600" },
  totalPriceRow: { flexDirection: "row-reverse", alignItems: "baseline" },
  totalValue: { fontSize: 24, fontWeight: "900", color: COLORS.primary },
  totalCurrency: { fontSize: 14, marginRight: 4 },

  checkoutBtn: {
    backgroundColor: COLORS.secondary,
    flexDirection: "row-reverse",
    justifyContent: "center",
    alignItems: "center",
    gap: 12,
    paddingVertical: 16,
    borderRadius: 16,
    shadowColor: COLORS.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  checkoutBtnText: { color: "#fff", fontSize: 18, fontWeight: "bold" },

  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingBottom: 60,
  },
  emptyCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 15,
    textAlign: "center",
    marginBottom: 32,
    paddingHorizontal: 40,
    lineHeight: 22,
  },
  shopButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 24,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  shopButtonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },
});
