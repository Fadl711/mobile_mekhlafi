import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Switch,
} from "react-native";
import { DrawerContentScrollView } from "@react-navigation/drawer";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useAuth } from "../store/useAuth";
import { useTheme } from "../contexts/ThemeContext";
import { COLORS } from "../constants/theme";

const LOGO = require("../assets/images/logo/mekhlafi.jpg");

export default function DrawerContent(props: any) {
  const { user, token, logout } = useAuth();
  const { isDark, toggleTheme, colors } = useTheme();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.replace("/");
  };

  return (
    <DrawerContentScrollView
      {...props}
      style={{ backgroundColor: colors.background }}
      contentContainerStyle={{ flex: 1 }}
    >
      {/* Header */}
      <View style={[styles.header, { backgroundColor: COLORS.primary }]}>
        <Image source={LOGO} style={styles.logo} />
        <Text style={styles.brandName}>المخلافي للتجارة والتبريد</Text>
        <Text style={styles.brandSub}>منذ 1979</Text>
      </View>

      {/* User Info */}
      <View style={[styles.userSection, { borderBottomColor: colors.border }]}>
        {token && user ? (
          <>
            <View style={styles.avatar}>
              <Ionicons name="person" size={28} color="#fff" />
            </View>
            <View style={{ flex: 1, marginRight: 12 }}>
              <Text style={[styles.userName, { color: colors.text }]}>
                {user.name}
              </Text>
              <Text style={[styles.userEmail, { color: colors.textSecondary }]}>
                {user.phone || user.email}
              </Text>
            </View>
          </>
        ) : (
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => router.push("/auth")}
          >
            <Ionicons name="log-in-outline" size={22} color="#fff" />
            <Text style={styles.loginButtonText}>تسجيل الدخول</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Menu Items */}
      <View style={styles.menuSection}>
        <MenuItem
          icon="home-outline"
          label="الرئيسية"
          color={colors.text}
          onPress={() => router.push("/")}
        />
        <MenuItem
          icon="cart-outline"
          label="سلة المشتريات"
          color={colors.text}
          onPress={() => router.push("/cart")}
        />
        <MenuItem
          icon="receipt-outline"
          label="طلباتي"
          color={colors.text}
          onPress={() => router.push("/orders")}
        />

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        {/* Dark Mode Toggle */}
        <View style={styles.menuItem}>
          <View
            style={{
              flexDirection: "row-reverse",
              alignItems: "center",
              flex: 1,
            }}
          >
            <Ionicons
              name={isDark ? "moon" : "sunny-outline"}
              size={22}
              color={isDark ? "#fbbf24" : colors.text}
            />
            <Text style={[styles.menuLabel, { color: colors.text }]}>
              الوضع الداكن
            </Text>
          </View>
          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: "#e2e8f0", true: COLORS.primary }}
            thumbColor={isDark ? "#fbbf24" : "#fff"}
          />
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <MenuItem
          icon="information-circle-outline"
          label="من نحن"
          color={colors.text}
          onPress={() => router.push("/about" as any)}
        />
        <MenuItem
          icon="call-outline"
          label="تواصل معنا"
          color={colors.text}
          onPress={() => router.push("/about" as any)}
        />
      </View>

      {/* Footer */}
      <View style={styles.footer}>
        {token && (
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={20} color={COLORS.danger} />
            <Text style={styles.logoutText}>تسجيل الخروج</Text>
          </TouchableOpacity>
        )}
        <Text style={[styles.version, { color: colors.textSecondary }]}>
          المخلافي للتجارة v1.0.0
        </Text>
      </View>
    </DrawerContentScrollView>
  );
}

function MenuItem({
  icon,
  label,
  color,
  onPress,
}: {
  icon: string;
  label: string;
  color: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={styles.menuItem}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Ionicons name={icon as any} size={22} color={color} />
      <Text style={[styles.menuLabel, { color }]}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  header: {
    padding: 24,
    paddingTop: 16,
    alignItems: "center",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 18,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.3)",
  },
  brandName: { color: "#fff", fontSize: 18, fontWeight: "900" },
  brandSub: { color: "rgba(255,255,255,0.7)", fontSize: 12, marginTop: 4 },

  userSection: {
    flexDirection: "row-reverse",
    alignItems: "center",
    padding: 20,
    borderBottomWidth: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.primary,
    justifyContent: "center",
    alignItems: "center",
  },
  userName: { fontSize: 16, fontWeight: "bold", textAlign: "right" },
  userEmail: { fontSize: 13, textAlign: "right", marginTop: 2 },

  loginButton: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 10,
    backgroundColor: COLORS.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    flex: 1,
    justifyContent: "center",
  },
  loginButtonText: { color: "#fff", fontSize: 16, fontWeight: "bold" },

  menuSection: { flex: 1, paddingTop: 8 },
  menuItem: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingVertical: 14,
    paddingHorizontal: 20,
  },
  menuLabel: {
    fontSize: 15,
    fontWeight: "600",
    marginRight: 14,
    flex: 1,
    textAlign: "right",
  },
  divider: { height: 1, marginHorizontal: 20, marginVertical: 8 },

  footer: { padding: 20, alignItems: "center" },
  logoutButton: {
    flexDirection: "row-reverse",
    alignItems: "center",
    gap: 8,
    marginBottom: 16,
  },
  logoutText: { color: COLORS.danger, fontSize: 14, fontWeight: "600" },
  version: { fontSize: 11 },
});
