import React from 'react';
import "react-native-reanimated";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { Drawer } from "expo-router/drawer";
import { StatusBar } from "expo-status-bar";
import { ThemeProvider } from "../contexts/ThemeContext";
import DrawerContent from "../components/DrawerContent";
import Toast from "../components/Toast";
import * as SplashScreen from 'expo-splash-screen';
import { useAuth } from '../store/useAuth';
import { useUI } from '../store/useUI';
import SocketService from '../services/SocketService';
import { SafeAreaProvider } from 'react-native-safe-area-context';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [appIsReady, setAppIsReady] = React.useState(false);
  const { user, token } = useAuth();

  React.useEffect(() => {
    const prepare = async () => {
      try {
        await new Promise(resolve => setTimeout(resolve, 500)); 
      } finally {
        setAppIsReady(true);
      }
    };
    prepare();
  }, []);

  // 1. Socket Lifecycle Management
  React.useEffect(() => {
    if (token && appIsReady) {
      try {
        SocketService.initSocket(token);
      } catch (e) {
        console.warn('Socket init error caught in layout:', e);
      }
    } else {
      SocketService.disconnectSocket();
    }
  }, [token, appIsReady]);

  // 2. Personal Notification Subscriptions
  React.useEffect(() => {
    if (user && token && appIsReady) {
      try {
        // Subscribe to Order Updates
        SocketService.subscribeToChannel(`private-customer.${user.id}`, 'order.updated', (data: any) => {
          console.log('ORDER NOTIFICATION RECEIVED:', data);
          
          useUI.getState().showToast({
              message: `تحديث للطلب #${data.order.reference_number}: ${data.order.order_status_label || data.order.order_status}`,
              type: 'success'
          });

          // Trigger System Notification (best-effort, won't crash if unavailable)
          try {
              const Notifications = require('expo-notifications');
              if (Notifications && Notifications.scheduleNotificationAsync) {
                Notifications.scheduleNotificationAsync({
                    content: {
                        title: "تحديث جديد للطلب 🔔",
                        body: `تم تحديث حالة طلبك رقم #${data.order.reference_number} إلى: ${data.order.order_status}`,
                        data: { orderId: data.order.id },
                    },
                    trigger: null,
                });
              }
          } catch (notifErr) {
            // expo-notifications may not be available in all environments
          }
        });

        // OrderAccepted event
        SocketService.subscribeToChannel(`private-customer.${user.id}`, 'OrderAccepted', (data: any) => {
          useUI.getState().showToast({
              message: "تم قبول طلبك بنجاح! 🎉",
              type: 'success'
          });
        });
      } catch (e) {
        console.warn('Channel subscription error caught in layout:', e);
      }
    }
  }, [user, token, appIsReady]);

  const onLayoutRootView = React.useCallback(async () => {
    if (appIsReady) {
      await SplashScreen.hideAsync();
    }
  }, [appIsReady]);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <GestureHandlerRootView style={{ flex: 1 }} onLayout={onLayoutRootView}>
          <Drawer
            drawerContent={(props) => <DrawerContent {...props} />}
            screenOptions={{
              headerShown: false,
              drawerPosition: "right",
              drawerType: "front",
              swipeEdgeWidth: 60,
            }}
          >
            <Drawer.Screen name="(tabs)" options={{ headerShown: false }} />
            <Drawer.Screen
              name="auth"
              options={{
                headerShown: false,
                drawerItemStyle: { display: "none" },
              }}
            />
            <Drawer.Screen
              name="product/[id]"
              options={{
                headerShown: false,
                drawerItemStyle: { display: "none" },
              }}
            />
            <Drawer.Screen
              name="about"
              options={{
                headerShown: false,
                drawerItemStyle: { display: "none" },
              }}
            />
            <Drawer.Screen
              name="notifications"
              options={{
                headerShown: false,
                drawerItemStyle: { display: "none" },
              }}
            />
            <Drawer.Screen
              name="modal"
              options={{
                headerShown: false,
                drawerItemStyle: { display: "none" },
              }}
            />
          </Drawer>
          <StatusBar style="auto" />
          <Toast />
        </GestureHandlerRootView>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
