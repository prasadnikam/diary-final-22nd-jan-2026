import React from 'react';
import { View, Text } from 'react-native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import MainTabNavigator from './MainTabNavigator';
import LoginScreen from '../screens/LoginScreen';
import SettingsScreen from '../screens/SettingsScreen';
import EntityDetailScreen from '../screens/EntityDetailScreen';
import EntityTimelineScreen from '../screens/EntityTimelineScreen';
import FeelingDetailScreen from '../screens/FeelingDetailScreen';
import PersonDetailScreen from '../screens/PersonDetailScreen';
import EventDetailScreen from '../screens/EventDetailScreen';
import FeedDetailScreen from '../screens/FeedDetailScreen';
import DiaryDetailScreen from '../screens/DiaryDetailScreen';
import ProfileScreen from '../screens/ProfileScreen';
import SignupScreen from '../screens/SignupScreen';
import OnboardingScreen from '../screens/OnboardingScreen';
import BrainSettingsScreen from '../screens/BrainSettingsScreen';
import { useAuth } from '../contexts/AuthContext';

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
    const { user, isLoading } = useAuth();

    if (isLoading) {
        // You might want a better loading component here
        return (
            <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
                <Text>Loading App...</Text>
            </View>
        );
    }

    return (
        <Stack.Navigator>
            {!user ? (
                // Auth Stack
                <>
                    <Stack.Screen
                        name="Login"
                        component={LoginScreen}
                        options={{ headerShown: false }}
                    />
                    <Stack.Screen
                        name="Signup"
                        component={SignupScreen}
                        options={{ headerShown: false }}
                    />
                </>
            ) : !user.isOnboardingFinished ? (
                // Onboarding Stack
                <Stack.Screen
                    name="Onboarding"
                    component={OnboardingScreen}
                    options={{ headerShown: false }}
                />
            ) : (
                // App Stack
                <>
                    <Stack.Screen
                        name="Diary"
                        component={MainTabNavigator}
                        options={{ headerShown: false }}
                    />
                    <Stack.Screen
                        name="Settings"
                        component={SettingsScreen}
                        options={{ title: 'Settings' }}
                    />
                    <Stack.Screen
                        name="BrainSettings"
                        component={BrainSettingsScreen}
                        options={{ headerShown: false }}
                    />
                    <Stack.Screen
                        name="EntityDetail"
                        component={EntityDetailScreen}
                        options={{ headerShown: false }}
                    />
                    <Stack.Screen
                        name="EntityTimeline"
                        component={EntityTimelineScreen}
                        options={{ title: 'Timeline' }}
                    />
                    <Stack.Screen
                        name="FeelingDetail"
                        component={FeelingDetailScreen}
                        options={{ headerShown: false }}
                    />
                    <Stack.Screen
                        name="PersonDetail"
                        component={PersonDetailScreen}
                        options={{ headerShown: false }}
                    />
                    <Stack.Screen
                        name="EventDetail"
                        component={EventDetailScreen}
                        options={{ headerShown: false }}
                    />
                    <Stack.Screen
                        name="FeedDetail"
                        component={FeedDetailScreen}
                        options={{ headerShown: false }}
                    />
                    <Stack.Screen
                        name="DiaryDetail"
                        component={DiaryDetailScreen}
                        options={{ headerShown: false }}
                    />
                    <Stack.Screen
                        name="Profile"
                        component={ProfileScreen}
                        options={{ headerShown: false }}
                    />
                </>
            )}
        </Stack.Navigator>
    );
}
