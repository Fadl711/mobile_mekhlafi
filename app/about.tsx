import React from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Linking,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { COLORS } from "../constants/theme";
import { useTheme } from "../contexts/ThemeContext";

const LOGO = require("../assets/images/logo/mekhlafi.jpg");

export default function AboutScreen() {
  const router = useRouter();
  const { colors, isDark } = useTheme();

  const openLink = (url: string) => {
    Linking.openURL(url).catch(() => {});
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      {/* App Bar */}
      <View
        style={[
          styles.appBar,
          { backgroundColor: colors.card, borderBottomColor: colors.border },
        ]}
      >
        <Text style={styles.brandName}>من نحن</Text>
        <TouchableOpacity
          style={[
            styles.backButton,
            { backgroundColor: isDark ? colors.background : "#f1f5f9" },
          ]}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-forward" size={22} color={colors.text} />
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero Section */}
        <View
          style={[
            styles.heroCard,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Image source={LOGO} style={styles.logo} />
          <Text style={[styles.companyName, { color: colors.text }]}>
            المخلافي للتجارة والتبريد
          </Text>
          <Text style={[styles.since, { color: colors.textSecondary }]}>
            منذ عام 1979م
          </Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            مؤسسة رائدة في مجال استيراد وتوزيع المواد الغذائية في اليمن.{"\n"}
            نقدم أفضل المنتجات الغذائية من لحوم ودواجن مجمدة، أجبان وألبان
            مستوردة، ومواد استهلاكية متنوعة بأعلى معايير الجودة.
          </Text>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            { value: "45+", label: "سنة خبرة", icon: "trophy-outline" },
            { value: "1000+", label: "منتج", icon: "cube-outline" },
            { value: "50+", label: "موظف", icon: "people-outline" },
          ].map((stat, i) => (
            <View
              key={i}
              style={[
                styles.statCard,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <Ionicons
                name={stat.icon as any}
                size={24}
                color={COLORS.primary}
              />
              <Text style={[styles.statValue, { color: COLORS.primary }]}>
                {stat.value}
              </Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>
                {stat.label}
              </Text>
            </View>
          ))}
        </View>

        {/* Services Section */}
        <View
          style={[
            styles.section,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            خدماتنا
          </Text>
          {[
            {
              icon: "snow-outline",
              title: "تبريد وتجميد",
              desc: "مخازن تبريد حديثة لحفظ المنتجات",
            },
            {
              icon: "car-outline",
              title: "توصيل",
              desc: "توصيل لجميع أنحاء المدينة",
            },
            {
              icon: "shield-checkmark-outline",
              title: "جودة مضمونة",
              desc: "منتجات مستوردة بأعلى المعايير",
            },
            {
              icon: "pricetags-outline",
              title: "أسعار منافسة",
              desc: "أسعار الجملة والتجزئة",
            },
          ].map((service, i) => (
            <View
              key={i}
              style={[
                styles.serviceRow,
                i < 3 && {
                  borderBottomColor: colors.border,
                  borderBottomWidth: 1,
                },
              ]}
            >
              <View
                style={[
                  styles.serviceIcon,
                  { backgroundColor: isDark ? colors.background : "#eef2ff" },
                ]}
              >
                <Ionicons
                  name={service.icon as any}
                  size={22}
                  color={COLORS.primary}
                />
              </View>
              <View style={styles.serviceInfo}>
                <Text style={[styles.serviceTitle, { color: colors.text }]}>
                  {service.title}
                </Text>
                <Text
                  style={[styles.serviceDesc, { color: colors.textSecondary }]}
                >
                  {service.desc}
                </Text>
              </View>
            </View>
          ))}
        </View>

        {/* Contact Section */}
        <View
          style={[
            styles.section,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            تواصل معنا
          </Text>
          {[
            {
              icon: "call-outline",
              label: "الهاتف",
              value: "+967 777 123 456",
              action: () => openLink("tel:+967777123456"),
            },
            {
              icon: "logo-whatsapp",
              label: "واتساب",
              value: "+967 777 123 456",
              action: () => openLink("https://wa.me/967777123456"),
            },
            {
              icon: "globe-outline",
              label: "الموقع",
              value: "mekhlafi.com",
              action: () => openLink("https://mekhlafi.com"),
            },
            {
              icon: "location-outline",
              label: "العنوان",
              value: "صنعاء - اليمن",
              action: () => {},
            },
          ].map((item, i) => (
            <TouchableOpacity
              key={i}
              style={[
                styles.contactRow,
                i < 3 && {
                  borderBottomColor: colors.border,
                  borderBottomWidth: 1,
                },
              ]}
              onPress={item.action}
            >
              <Ionicons
                name="chevron-back"
                size={18}
                color={colors.textSecondary}
              />
              <View style={styles.contactInfo}>
                <Text
                  style={[styles.contactLabel, { color: colors.textSecondary }]}
                >
                  {item.label}
                </Text>
                <Text style={[styles.contactValue, { color: colors.text }]}>
                  {item.value}
                </Text>
              </View>
              <View
                style={[
                  styles.contactIcon,
                  { backgroundColor: isDark ? colors.background : "#eef2ff" },
                ]}
              >
                <Ionicons
                  name={item.icon as any}
                  size={20}
                  color={COLORS.primary}
                />
              </View>
            </TouchableOpacity>
          ))}
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            جميع الحقوق محفوظة © {new Date().getFullYear()}
          </Text>
          <Text style={[styles.footerText, { color: colors.textSecondary }]}>
            المخلافي للتجارة والتبريد
          </Text>
        </View>
      </ScrollView>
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
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: "center",
    alignItems: "center",
  },

  content: { padding: 16, paddingBottom: 40 },

  heroCard: {
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    borderWidth: 1,
    marginBottom: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 12,
    elevation: 3,
  },
  logo: { width: 80, height: 80, borderRadius: 20, marginBottom: 16 },
  companyName: { fontSize: 22, fontWeight: "900", marginBottom: 4 },
  since: { fontSize: 14, fontWeight: "600", marginBottom: 16 },
  description: {
    fontSize: 14,
    lineHeight: 24,
    textAlign: "center",
  },

  statsRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 16,
    gap: 8,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    padding: 16,
    alignItems: "center",
    borderWidth: 1,
  },
  statValue: { fontSize: 22, fontWeight: "900", marginTop: 6 },
  statLabel: { fontSize: 11, fontWeight: "600", marginTop: 2 },

  section: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "right",
    marginBottom: 16,
  },

  serviceRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingVertical: 14,
    gap: 12,
  },
  serviceIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  serviceInfo: { flex: 1, alignItems: "flex-end" },
  serviceTitle: { fontSize: 15, fontWeight: "bold", marginBottom: 2 },
  serviceDesc: { fontSize: 12 },

  contactRow: {
    flexDirection: "row-reverse",
    alignItems: "center",
    paddingVertical: 14,
    gap: 12,
  },
  contactIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  contactInfo: { flex: 1, alignItems: "flex-end" },
  contactLabel: { fontSize: 12, marginBottom: 2 },
  contactValue: { fontSize: 14, fontWeight: "600" },

  footer: { alignItems: "center", marginTop: 8, marginBottom: 16 },
  footerText: { fontSize: 12, lineHeight: 20 },
});
