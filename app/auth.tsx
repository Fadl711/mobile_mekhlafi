import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import * as Location from "expo-location";
import MapView, { Marker } from "react-native-maps";
import client from "../api/client";
import { useAuth } from "../store/useAuth";
import { COLORS } from "../constants/theme";
import { useTheme } from "../contexts/ThemeContext";

const LOGO = require("../assets/images/logo/mekhlafi.jpg");

const USER_TYPES = [
  { id: 4, label: "عميل", icon: "person" },
  { id: 3, label: "تاجر تجزئة", icon: "storefront" },
  { id: 2, label: "تاجر جملة", icon: "business" },
];

export default function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [branches, setBranches] = useState<any[]>([]);
  const [showMap, setShowMap] = useState(false);
  
  const [errors, setErrors] = useState<any>({});
  
  const [form, setForm] = useState({
    name: "",
    phone: "",
    password: "",
    branch_id: "",
    user_type: 4,
    lat: "",
    lng: "",
  });

  const router = useRouter();
  const { login } = useAuth();
  const { colors, isDark } = useTheme();
  const mapRef = useRef<MapView>(null);

  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    try {
      const res = await client.get("/branches");
      setBranches(res.data.branches);
    } catch (e) {
      console.error("Failed to fetch branches", e);
    }
  };

  const handleGetCurrentLocation = async () => {
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("خطأ", "يجب توفير صلاحية الوصول للموقع الجغرافي.");
      return;
    }

    let location = await Location.getCurrentPositionAsync({});
    const { latitude, longitude } = location.coords;
    
    setForm({
      ...form,
      lat: latitude.toString(),
      lng: longitude.toString(),
    });

    mapRef.current?.animateToRegion({
        latitude,
        longitude,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01
    }, 1000);
  };

  const handleSubmit = async () => {
    setErrors({});
    if (isLogin) {
      if (!form.phone || !form.password) {
        Alert.alert("تنبيه", "يرجى إدخال رقم الهاتف وكلمة المرور.");
        return;
      }
    } else {
      if (!form.name || !form.phone || !form.branch_id || !form.password || !form.lat) {
        Alert.alert("تنبيه", "يرجى تعبئة كافة الحقول وتحديد الموقع على الخارطة.");
        return;
      }
    }

    setLoading(true);
    try {
      const endpoint = isLogin ? "/login" : "/register";
      const payload = isLogin
        ? { phone: form.phone, password: form.password }
        : form;

      const response = await client.post(endpoint, payload);
      await login(response.data.access_token, response.data.user);

      Alert.alert(
        "مرحباً بك",
        isLogin
          ? "سعداء برؤيتك مجدداً!"
          : "تم إنشاء حسابك بنجاح، أهلاً بك في المخلافي!",
        [{ text: "حسناً", onPress: () => router.back() }]
      );
    } catch (error: any) {
      if (error.response?.status === 422) {
        setErrors(error.response.data.errors);
      } else {
        const msg = error.response?.data?.message || "حدث خطأ في عملية المصادقة.";
        Alert.alert("خطأ", msg);
      }
    } finally {
      setLoading(false);
    }
  };

  const FieldError = ({ field }: { field: string }) => {
    if (errors[field]) {
      return <Text style={styles.fieldErrorText}>{errors[field][0]}</Text>;
    }
    return null;
  };

  return (
    <SafeAreaView
      style={[styles.safeArea, { backgroundColor: colors.background }]}
      edges={["top", "bottom"]}
    >
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Top Bar with Back Button */}
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => router.back()}
          >
            <Ionicons name="arrow-forward" size={24} color="#0f172a" />
          </TouchableOpacity>

          <View style={styles.header}>
            <View style={styles.logoContainer}>
              <Image source={LOGO} style={styles.logo} resizeMode="contain" />
            </View>
            <Text style={styles.title}>
              {isLogin ? "تسجيل الدخول" : "إنشاء حساب جديد"}
            </Text>
            <Text style={styles.subtitle}>
              {isLogin
                ? "قم بتسجيل الدخول لمتابعة تسوق أفضل المنتجات الغذائية"
                : "انضم إلينا الآن واستمتع بأفضل عروض المخلافي للتجارة"}
            </Text>
          </View>

          <View style={styles.formContainer}>
            {!isLogin && (
              <>
                <Text style={styles.label}>نوع العضوية</Text>
                <View style={styles.typeCardsContainer}>
                  {USER_TYPES.map((type) => (
                    <TouchableOpacity
                      key={type.id}
                      style={[
                        styles.typeCard,
                        { backgroundColor: isDark ? colors.card : "#f8fafc" },
                        form.user_type === type.id && styles.typeCardActive,
                      ]}
                      onPress={() => setForm({ ...form, user_type: type.id })}
                    >
                      <Ionicons
                        name={type.icon as any}
                        size={24}
                        color={form.user_type === type.id ? "#fff" : COLORS.primary}
                      />
                      <Text
                        style={[
                          styles.typeCardText,
                          { color: form.user_type === type.id ? "#fff" : colors.text },
                        ]}
                      >
                        {type.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={styles.label}>البيانات الأساسية</Text>
                <View style={[styles.inputGroup, errors.name && styles.inputError]}>
                  <Ionicons name="person-outline" size={20} color="#64748b" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="الاسم الكامل"
                    placeholderTextColor="#94a3b8"
                    value={form.name}
                    onChangeText={(v) => setForm({ ...form, name: v })}
                  />
                </View>
                <FieldError field="name" />

                <View style={[styles.inputGroup, errors.phone && styles.inputError]}>
                  <Ionicons name="call-outline" size={20} color="#64748b" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="رقم الجوال (77xxxxxxx)"
                    placeholderTextColor="#94a3b8"
                    keyboardType="phone-pad"
                    value={form.phone}
                    onChangeText={(v) => setForm({ ...form, phone: v })}
                  />
                </View>
                <FieldError field="phone" />
              </>
            )}

            {isLogin && (
              <>
                <View style={[styles.inputGroup, errors.phone && styles.inputError]}>
                  <Ionicons name="call-outline" size={20} color="#64748b" style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="رقم الجوال"
                    placeholderTextColor="#94a3b8"
                    keyboardType="phone-pad"
                    value={form.phone}
                    onChangeText={(v) => setForm({ ...form, phone: v })}
                  />
                </View>
                <FieldError field="phone" />
              </>
            )}

            {!isLogin && (
              <>
                <Text style={styles.label}>المنطقة والفرع الأقرب</Text>
                <View style={styles.branchesPickerContainer}>
                    {branches.map(branch => (
                        <TouchableOpacity 
                            key={branch.id} 
                            style={[
                                styles.branchOption,
                                { backgroundColor: isDark ? colors.card : "#fff", borderColor: colors.border },
                                form.branch_id === branch.id.toString() && styles.branchOptionActive
                            ]}
                            onPress={() => setForm({ ...form, branch_id: branch.id.toString() })}
                        >
                            <View style={styles.branchPoint} />
                            <Text style={[
                                styles.branchText,
                                { color: colors.text },
                                form.branch_id === branch.id.toString() && { color: '#fff', fontWeight: 'bold' }
                            ]}>
                                {branch.branch_name} ({branch.location_city})
                            </Text>
                            {form.branch_id === branch.id.toString() && (
                                <Ionicons name="checkmark-circle" size={20} color="#fff" />
                            )}
                        </TouchableOpacity>
                    ))}
                </View>
                <FieldError field="branch_id" />

                <TouchableOpacity 
                    style={[
                        styles.mapButton, 
                        { backgroundColor: isDark ? colors.card : "#f8fafc" },
                        form.lat ? styles.mapButtonActive : {}
                    ]} 
                    onPress={() => {
                        if (Platform.OS === 'android') {
                            Alert.alert(
                                "تنبيه الخرائط",
                                "الخرائط تحتاج لإعادة بناء التطبيق (Run Android) لتعمل. هل تود استخدام موقع افتراضي (صنعاء) لتجاوز هذه الخطوة الآن؟",
                                [
                                    { text: "فتح الخريطة (قد ينهار التطبيق)", onPress: () => setShowMap(true) },
                                    { 
                                        text: "استخدام موقع افتراضي", 
                                        onPress: () => {
                                            setForm({ ...form, lat: "15.3694", lng: "44.1910" });
                                            Alert.alert("تم", "تم تحديد موقع افتراضي بنجاح.");
                                        } 
                                    },
                                    { text: "إلغاء", style: "cancel" }
                                ]
                            );
                        } else {
                            setShowMap(true);
                        }
                    }}
                >
                    <Ionicons name="map-outline" size={22} color={form.lat ? "#fff" : COLORS.primary} />
                    <Text style={[styles.mapButtonText, form.lat && { color: '#fff' }]}>
                        {form.lat ? "تم تحديد الموقع بنجاح" : "تحديد الموقع (أو استخدام الافتراضي)"}
                    </Text>
                </TouchableOpacity>
                <FieldError field="lat" />
              </>
            )}

            <View style={[styles.inputGroup, errors.password && styles.inputError]}>
              <Ionicons name="lock-closed-outline" size={20} color="#64748b" style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                placeholder="كلمة المرور"
                placeholderTextColor="#94a3b8"
                secureTextEntry
                value={form.password}
                onChangeText={(v) => setForm({ ...form, password: v })}
              />
            </View>
            <FieldError field="password" />

            {isLogin && (
              <TouchableOpacity style={styles.forgotPassword}>
                <Text style={styles.forgotPasswordText}>هل نسيت كلمة المرور؟</Text>
              </TouchableOpacity>
            )}

            <TouchableOpacity style={styles.button} onPress={handleSubmit} disabled={loading} activeOpacity={0.8}>
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.buttonText}>{isLogin ? "تسجيل الدخول" : "تأكيد وإنشاء الحساب"}</Text>
              )}
            </TouchableOpacity>

            <View style={styles.switchContainer}>
              <Text style={styles.switchTextSub}>
                {isLogin ? "ليس لديك حساب؟" : "لديك حساب بالفعل؟"}
              </Text>
              <TouchableOpacity onPress={() => setIsLogin(!isLogin)}>
                <Text style={styles.switchTextMain}>{isLogin ? "سجل الآن" : "سجل الدخول"}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Map Modal */}
      <Modal visible={showMap} animationType="slide">
          <SafeAreaView style={{ flex: 1 }}>
              <View style={styles.mapHeader}>
                  <TouchableOpacity onPress={() => setShowMap(false)}>
                      <Ionicons name="close" size={28} color={colors.text} />
                  </TouchableOpacity>
                  <Text style={[styles.mapTitle, { color: colors.text }]}>تحديد الموقع الجغرافي</Text>
                  <TouchableOpacity onPress={handleGetCurrentLocation}>
                      <Ionicons name="locate" size={28} color={COLORS.primary} />
                  </TouchableOpacity>
              </View>

              <MapView
                ref={mapRef}
                style={{ flex: 1 }}
                mapType="standard"
                showsUserLocation={true}
                initialRegion={{
                  latitude: 15.3694,
                  longitude: 44.1910,
                  latitudeDelta: 0.1,
                  longitudeDelta: 0.1,
                }}
                onPress={(e) => {
                  setForm({
                    ...form,
                    lat: e.nativeEvent.coordinate.latitude.toString(),
                    lng: e.nativeEvent.coordinate.longitude.toString(),
                  });
                }}
              >
                {form.lat ? (
                    <Marker 
                        coordinate={{ 
                            latitude: parseFloat(form.lat), 
                            longitude: parseFloat(form.lng) 
                        }} 
                        pinColor={COLORS.primary}
                    />
                ) : null}
              </MapView>

              <View style={styles.mapFooter}>
                  <Text style={styles.mapHint}>قم بسحب العلامة أو الضغط على الخارطة لتحديد موقعك بدقة</Text>
                  <TouchableOpacity 
                    style={[styles.button, { marginTop: 12 }]} 
                    onPress={() => setShowMap(false)}
                   >
                      <Text style={styles.buttonText}>حفظ وإغلاق</Text>
                  </TouchableOpacity>
              </View>
          </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  scrollContent: { flexGrow: 1, padding: 24, paddingBottom: 40 },

  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f1f5f9",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    alignSelf: "flex-end", // RTL align to right visually if needed, but flex-end works
  },

  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  logoContainer: {
    width: 120,
    height: 120,
    borderRadius: 20,
    backgroundColor: "#f8fafc",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
    padding: 10,
  },
  logo: { width: "100%", height: "100%" },
  title: {
    fontSize: 28,
    fontWeight: "900",
    color: COLORS.primary,
    marginBottom: 8,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "#64748b",
    textAlign: "center",
    paddingHorizontal: 20,
    lineHeight: 22,
  },

  formContainer: { flex: 1 },

  inputGroup: {
    flexDirection: "row-reverse",
    alignItems: "center",
    backgroundColor: "#f8fafc",
    borderWidth: 1,
    borderColor: "#e2e8f0",
    borderRadius: 12,
    paddingHorizontal: 16,
    height: 56,
    marginBottom: 16,
  },
  inputError: {
    borderColor: "#ef4444",
    backgroundColor: "#fef2f2",
  },
  fieldErrorText: {
    color: "#ef4444",
    fontSize: 12,
    marginTop: -12,
    marginBottom: 16,
    marginRight: 8,
    textAlign: 'right',
    fontWeight: '600'
  },
  inputIcon: { marginLeft: 12 },
  input: {
    flex: 1,
    height: "100%",
    fontSize: 16,
    color: "#0f172a",
    textAlign: "right",
  },

  forgotPassword: { alignSelf: "flex-start", marginBottom: 24, marginTop: -4 },
  forgotPasswordText: {
    fontSize: 13,
    color: COLORS.secondary,
    fontWeight: "600",
  },

  button: {
    backgroundColor: COLORS.primary,
    height: 56,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginTop: 8,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },

  switchContainer: {
    flexDirection: "row-reverse",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 32,
    gap: 8,
  },
  switchTextSub: { color: "#64748b", fontSize: 15 },
  switchTextMain: { color: COLORS.secondary, fontSize: 15, fontWeight: "bold" },

  label: {
    fontSize: 14,
    fontWeight: "800",
    color: "#64748b",
    marginBottom: 12,
    marginTop: 8,
    textAlign: "right",
    textTransform: "uppercase",
  },

  typeCardsContainer: {
    flexDirection: "row-reverse",
    gap: 10,
    marginBottom: 24,
  },
  typeCard: {
    flex: 1,
    padding: 12,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  typeCardActive: {
    backgroundColor: COLORS.primary,
    borderColor: COLORS.primary,
    shadowColor: COLORS.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  typeCardText: {
    fontSize: 12,
    fontWeight: "900",
    textAlign: "center",
  },

  branchOption: {
    flexDirection: "row-reverse",
    alignItems: "center",
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    marginBottom: 10,
    gap: 12,
  },
  branchOptionActive: {
    backgroundColor: COLORS.secondary,
    borderColor: COLORS.secondary,
    shadowColor: COLORS.secondary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  branchPoint: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: COLORS.primary,
  },
  branchText: {
    fontSize: 14,
    flex: 1,
    textAlign: "right",
  },

  mapButton: {
    flexDirection: "row-reverse",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
    backgroundColor: "#f8fafc",
    borderWidth: 1.5,
    borderColor: COLORS.primary,
    borderStyle: "dashed",
    borderRadius: 12,
    height: 56,
    marginBottom: 24,
  },
  mapButtonActive: {
      backgroundColor: "#10b981",
      borderColor: "#10b981",
      borderStyle: "solid",
  },
  mapButtonText: {
    fontSize: 14,
    fontWeight: "bold",
    color: COLORS.primary,
  },

  mapHeader: {
      flexDirection: "row-reverse",
      justifyContent: "space-between",
      alignItems: "center",
      padding: 20,
      borderBottomWidth: 1,
      borderBottomColor: "#f1f5f9",
  },
  mapTitle: {
      fontSize: 16,
      fontWeight: "bold",
  },
  mapFooter: {
      padding: 20,
      backgroundColor: "#fff",
      borderTopWidth: 1,
      borderTopColor: "#f1f5f9",
  },
  mapHint: {
      fontSize: 13,
      color: "#64748b",
      textAlign: "center",
  },
});
