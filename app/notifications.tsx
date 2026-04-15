import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import client from "../api/client";
import { COLORS } from "../constants/theme";
import { useTheme } from "../contexts/ThemeContext";

export default function NotificationsScreen() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { colors, isDark } = useTheme();
  const router = useRouter();

  const fetchNotifications = useCallback(async (showLoading = true) => {
    if (showLoading) setLoading(true);
    try {
      const res = await client.get("/notifications");
      setNotifications(res.data.notifications);
    } catch (e) {
      console.error("Failed to fetch notifications", e);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const onRefresh = () => {
    setRefreshing(true);
    fetchNotifications(false);
  };

  const markAsRead = async (id: number) => {
    try {
      await client.post(`/notifications/${id}/read`);
      setNotifications(prev => 
        prev.map(n => n.id === id ? { ...n, is_read: 1 } : n)
      );
    } catch (e) {
      console.error(e);
    }
  };

  const markAllRead = async () => {
    try {
      await client.post("/notifications/read-all");
      setNotifications(prev => prev.map(n => ({ ...n, is_read: 1 })));
    } catch (e) {
      console.error(e);
    }
  };

  const renderItem = ({ item }: { item: any }) => {
    const isRead = item.is_read == 1 || item.is_read === true;
    
    return (
      <TouchableOpacity 
        style={[
            styles.notificationCard, 
            { backgroundColor: isDark ? colors.card : "#fff", borderColor: colors.border },
            !isRead && styles.unreadCard
        ]}
        onPress={() => markAsRead(item.id)}
      >
        <View style={[styles.iconContainer, { backgroundColor: isRead ? "#f1f5f9" : "#e0e7ff" }]}>
          <Ionicons 
            name={item.type === 'order_approved' ? "checkmark-circle" : "notifications"} 
            size={24} 
            color={isRead ? "#64748b" : COLORS.primary} 
          />
        </View>
        <View style={styles.contentContainer}>
          <Text style={[styles.title, { color: colors.text }, !isRead && styles.unreadText]}>
                {item.title}
          </Text>
          <Text style={[styles.message, { color: colors.textSecondary }]}>
                {item.message}
          </Text>
          <Text style={styles.time}>
                {new Date(item.created_at).toLocaleString('ar-YE', { hour: '2-digit', minute: '2-digit', day: 'numeric', month: 'short' })}
          </Text>
        </View>
        {!isRead && <View style={styles.unreadDot} />}
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]} edges={["top"]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <Ionicons name="arrow-forward" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.text }]}>التنبيهات</Text>
        <TouchableOpacity onPress={markAllRead}>
          <Text style={{ color: COLORS.primary, fontWeight: 'bold' }}>تحديد الكل</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      ) : (
        <FlatList
          data={notifications}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={[COLORS.primary]} />
          }
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons name="notifications-off-outline" size={80} color="#cbd5e1" />
              <Text style={styles.emptyText}>لا توجد تنبيهات حالياً</Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f1f5f9",
  },
  headerTitle: { fontSize: 20, fontWeight: "bold" },
  backButton: { width: 40 },
  listContent: { padding: 16 },
  notificationCard: {
    flexDirection: "row-reverse",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    alignItems: "center",
    gap: 12,
  },
  unreadCard: {
      backgroundColor: "#f8faff",
      borderColor: "#e0e7ff",
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  contentContainer: { flex: 1 },
  title: { fontSize: 16, fontWeight: "600", marginBottom: 4, textAlign: 'right' },
  unreadText: { fontWeight: "800" },
  message: { fontSize: 13, lineHeight: 18, textAlign: 'right', marginBottom: 6 },
  time: { fontSize: 11, color: "#94a3b8", textAlign: 'right' },
  unreadDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: COLORS.primary },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyContainer: { alignItems: "center", marginTop: 100 },
  emptyText: { marginTop: 16, fontSize: 16, color: "#64748b", fontWeight: "600" },
});
