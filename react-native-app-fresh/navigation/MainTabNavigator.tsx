import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Newspaper, NotebookPen, Sparkles, User } from 'lucide-react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import DiaryScreen from '../screens/DiaryScreen';
import FeedScreen from '../screens/FeedScreen';
import MemoriesScreen from '../screens/MemoriesScreen';
import ProfileScreen from '../screens/ProfileScreen';
import { theme } from '../constants/theme';
import { LinearGradient } from 'expo-linear-gradient';

const Tab = createBottomTabNavigator();

export default function MainTabNavigator() {
    const insets = useSafeAreaInsets();

    const ICON_SIZE = 24;

    return (
        <Tab.Navigator
            initialRouteName="Diary"
            screenOptions={({ route }) => ({
                tabBarActiveTintColor: theme.colors.primary,
                tabBarInactiveTintColor: '#94A3B8', // Slate-400
                tabBarLabelStyle: {
                    fontSize: 10,
                    fontWeight: '600',
                    marginTop: 2,
                    marginBottom: Platform.OS === 'ios' ? 0 : 4,
                },
                tabBarStyle: {
                    height: 60 + (insets.bottom > 0 ? insets.bottom : 10),
                    backgroundColor: '#ffffff',
                    borderTopWidth: 1,
                    borderTopColor: '#F1F5F9',
                    elevation: 0,
                    shadowOpacity: 0,
                    paddingTop: 8,
                    paddingBottom: insets.bottom > 0 ? insets.bottom - 4 : 8,
                },
                tabBarBackground: undefined,
                headerShown: false,
                tabBarIcon: ({ focused, color, size }) => {
                    const iconProps = {
                        size: focused ? 26 : 24,
                        color: color,
                        strokeWidth: focused ? 2.5 : 2,
                    };

                    if (route.name === 'Feed') {
                        return <Newspaper {...iconProps} />;
                    } else if (route.name === 'Diary') {
                        return <NotebookPen {...iconProps} />;
                    } else if (route.name === 'Memories') {
                        return <Sparkles {...iconProps} />;
                    } else if (route.name === 'Profile') {
                        return <User {...iconProps} />;
                    }
                },
                tabBarItemStyle: {
                    paddingTop: 10,
                    paddingBottom: 10,
                },
            })}
        >
            <Tab.Screen
                name="Feed"
                component={FeedScreen}
                options={{ tabBarLabel: 'Feed' }}
            />
            <Tab.Screen
                name="Diary"
                component={DiaryScreen}
                options={{ tabBarLabel: 'Journal' }}
            />
            <Tab.Screen
                name="Memories"
                component={MemoriesScreen}
                options={{ tabBarLabel: 'Memories' }}
            />
            <Tab.Screen
                name="Profile"
                component={ProfileScreen}
                options={{ tabBarLabel: 'Profile' }}
            />
        </Tab.Navigator>
    );
}

const styles = StyleSheet.create({
    // Add any extra styles if needed
});
