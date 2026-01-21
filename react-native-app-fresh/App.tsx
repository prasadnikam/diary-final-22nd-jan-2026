import React, { useEffect, useState, useCallback } from 'react';
import { View, StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import AppNavigator from './navigation/AppNavigator';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { initDatabase } from './services/database';

// Keep the splash screen visible while we fetch resources
SplashScreen.preventAutoHideAsync();

import { createNavigationContainerRef } from '@react-navigation/native';
// import * as Notifications from 'expo-notifications';

export const navigationRef = createNavigationContainerRef<any>();

export default function App() {
    const [appIsReady, setAppIsReady] = useState(false);

    useEffect(() => {
        async function prepare() {
            try {
                // Initialize Database with timeout
                console.log('App: Starting initialization...');
                const dbInitPromise = initDatabase();
                const timeoutPromise = new Promise((_, reject) =>
                    setTimeout(() => reject(new Error('Database initialization timed out')), 5000)
                );

                try {
                    console.log('App: Waiting for DB...');
                    await Promise.race([dbInitPromise, timeoutPromise]);
                    console.log('App: Database initialized successfully');
                } catch (dbError) {
                    console.error('App: Database initialization warning:', dbError);
                    // Proceed anyway so app doesn't hang
                }

                // Pre-load fonts, make any API calls you need to do here
                await new Promise(resolve => setTimeout(resolve, 500));
            } catch (e) {
                console.warn(e);
            } finally {
                // Tell the application to render
                console.log('App: Setting appIsReady to true');
                setAppIsReady(true);
                console.log('App: Hiding splash screen');
                await SplashScreen.hideAsync();
            }
        }

        prepare();
    }, []);

    // Handle Notifications
    useEffect(() => {
        // const subscription = Notifications.addNotificationResponseReceivedListener(response => {
        //     const data = response.notification.request.content.data;
        //     if (data?.screen === 'FeedDetail' && data?.feedId) {
        //         if (navigationRef.isReady()) {
        //             navigationRef.navigate('FeedDetail', { feedId: data.feedId });
        //         }
        //     }
        // });
        // return () => subscription.remove();
    }, []);

    if (!appIsReady) {
        return null; // Keep splash screen visible
    }

    return (
        <GestureHandlerRootView style={styles.container}>
            <SafeAreaProvider>
                <ThemeProvider>
                    <AuthProvider>
                        <NavigationContainer ref={navigationRef}>
                            <AppNavigator />
                        </NavigationContainer>
                        <StatusBar style="auto" />
                    </AuthProvider>
                </ThemeProvider>
            </SafeAreaProvider>
        </GestureHandlerRootView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
});
