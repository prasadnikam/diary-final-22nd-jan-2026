import * as Device from 'expo-device';
import { Platform } from 'react-native';
import Constants, { ExecutionEnvironment } from 'expo-constants';

// Helper to determine if we are running in Expo Go
const isExpoGo = Constants.executionEnvironment === ExecutionEnvironment.StoreClient;

const setupNotificationHandler = () => {
    if (isExpoGo) {
        console.log("Notification handler setup skipped (Expo Go environment)");
        return;
    }

    try {
        // Expo Go on Android no longer supports remote notifications in SDK 53+
        // We only attempt to load if not in Expo Go or if strictly necessary
        const Notifications = require('expo-notifications');
        Notifications.setNotificationHandler({
            handleNotification: async () => ({
                shouldShowAlert: true,
                shouldPlaySound: true,
                shouldSetBadge: false,
                shouldShowBanner: true,
                shouldShowList: true,
            }),
        });
    } catch (e) {
        console.log("Notification handler setup skipped (likely Expo Go restriction)");
    }
};

export async function registerForPushNotificationsAsync() {
    // Return early if in Expo Go to avoid crashes
    if (isExpoGo) {
        console.log("Skipping push notification registration (Expo Go environment)");
        return;
    }

    // Basic check to avoid crashing in Expo Go on Android
    if (Platform.OS === 'android' && Device.isDevice === false) {
        // Ideally we check Constants.appOwnership === 'expo' but Device.isDevice is a decent proxy for emulators 
        // However, Expo Go runs on real devices too.
        // The error is specific to "expo-notifications". 
        console.log("Skipping push notification registration on Android (potentially Expo Go)");
    }

    try {
        setupNotificationHandler();
    } catch (e) {
        console.log("Failed to setup notification handler");
        return;
    }

    let token;

    if (Platform.OS === 'android') {
        try {
            const Notifications = require('expo-notifications');
            await Notifications.setNotificationChannelAsync('default', {
                name: 'default',
                importance: Notifications.AndroidImportance.MAX,
                vibrationPattern: [0, 250, 250, 250],
                lightColor: '#FF231F7C',
            });
        } catch (e) {
            console.log("Error setting notification channel (likely Expo Go):", e);
            return; // Exit early if we can't even set channels
        }
    }

    if (Device.isDevice) {
        try {
            const Notifications = require('expo-notifications');
            const { status: existingStatus } = await Notifications.getPermissionsAsync();
            let finalStatus = existingStatus;
            if (existingStatus !== 'granted') {
                const { status } = await Notifications.requestPermissionsAsync();
                finalStatus = status;
            }
            if (finalStatus !== 'granted') {
                console.log('Failed to get push token for push notification!');
                return;
            }
            // token = (await Notifications.getExpoPushTokenAsync()).data;
            // console.log(token);
        } catch (e) {
            console.log("Error requesting notification permissions (likely Expo Go):", e);
        }
    } else {
        console.log('Must use physical device for Push Notifications');
    }

    return token;
}

export async function scheduleFeedNotification(feedTitle: string) {
    if (isExpoGo) {
        console.log(`[Expo Go] Simulated Notification: New Feed Generated! "${feedTitle}"`);
        return;
    }

    try {
        const Notifications = require('expo-notifications') as any;
        await Notifications.scheduleNotificationAsync({
            content: {
                title: "✨ New Feed Generated!",
                body: `Your diary entry has been magically transformed: "${feedTitle}"`,
                data: { data: 'goes here' },
                sound: true
            },
            trigger: null, // Send immediately
        });
    } catch (error) {
        console.error("Failed to schedule notification", error);
    }
}

export async function scheduleAnalysisNotification(summary: string) {
    if (isExpoGo) {
        console.log(`[Expo Go] Simulated Notification: Memory Analyzed! "${summary}"`);
        return;
    }

    try {
        const Notifications = require('expo-notifications') as any;
        await Notifications.scheduleNotificationAsync({
            content: {
                title: "🧠 Memory Analyzed!",
                body: `We've extracted new insights: ${summary}`,
                data: { data: 'analysis_complete' },
                sound: true
            },
            trigger: null, // Send immediately
        });
    } catch (error: any) {
        console.error("Failed to schedule analysis notification", error);
    }
}

export async function scheduleCommentNotification(commenterName: string, message: string) {
    if (isExpoGo) {
        console.log(`[Expo Go] Simulated Notification: ${commenterName} commented: "${message}"`);
        return;
    }

    try {
        const Notifications = require('expo-notifications') as any;
        await Notifications.scheduleNotificationAsync({
            content: {
                title: `💬 New Comment from ${commenterName}`,
                body: message,
                data: { type: 'comment' },
                sound: true
            },
            trigger: null,
        });
    } catch (error) {
        console.error("Failed to schedule comment notification", error);
    }
}
