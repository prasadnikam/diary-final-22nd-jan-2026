import React from 'react';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Smile, Users, Zap } from 'lucide-react-native'; // Icons matching screenshot
import MoodFlowScreen from '../screens/MoodFlowScreen';
import TheCrewScreen from '../screens/TheCrewScreen';
// Renaming Activities to Events based on screenshot label, though file stays ActivitiesScreen for now to avoid loose files
import ActivitiesScreen from '../screens/ActivitiesScreen';

const Tab = createMaterialTopTabNavigator();

function CustomTabBar({ state, descriptors, navigation }: any) {
    return (
        <View style={styles.tabContainer}>
            {state.routes.map((route: any, index: any) => {
                const { options } = descriptors[route.key];
                const label =
                    options.tabBarLabel !== undefined
                        ? options.tabBarLabel
                        : options.title !== undefined
                            ? options.title
                            : route.name;

                const isFocused = state.index === index;

                const onPress = () => {
                    const event = navigation.emit({
                        type: 'tabPress',
                        target: route.key,
                        canPreventDefault: true,
                    });

                    if (!isFocused && !event.defaultPrevented) {
                        navigation.navigate(route.name);
                    }
                };

                // Icon Logic
                let IconComponent;
                if (route.name === 'Moods') IconComponent = Smile;
                else if (route.name === 'Crew') IconComponent = Users;
                else IconComponent = Zap;

                return (
                    <TouchableOpacity
                        key={index}
                        accessibilityRole="button"
                        accessibilityState={isFocused ? { selected: true } : {}}
                        accessibilityLabel={options.tabBarAccessibilityLabel}
                        testID={options.tabBarTestID}
                        onPress={onPress}
                        style={[
                            styles.tabButton,
                            isFocused && styles.tabButtonActive
                        ]}
                    >
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <IconComponent
                                size={18}
                                color={isFocused ? '#7C4DFF' : '#9E9E9E'}
                                style={{ marginRight: 6 }}
                            />
                            <Text style={[
                                styles.tabText,
                                isFocused ? styles.tabTextActive : styles.tabTextInactive
                            ]}>
                                {label}
                            </Text>

                            {/* Red Dot for Moods as in screenshot */}
                            {route.name === 'Moods' && (
                                <View style={styles.badgeDot} />
                            )}
                        </View>
                    </TouchableOpacity>
                );
            })}
        </View>
    );
}

export default function MemoriesNavigator() {
    return (
        <SafeAreaView style={{ flex: 1, backgroundColor: '#FFFFFF' }} edges={['top']}>
            <Tab.Navigator
                tabBar={props => <CustomTabBar {...props} />}
                screenOptions={{
                    swipeEnabled: true,
                }}
            >
                <Tab.Screen
                    name="Moods"
                    component={MoodFlowScreen}
                    options={{ title: 'Moods' }}
                />
                <Tab.Screen
                    name="Crew"
                    component={TheCrewScreen}
                    options={{ title: 'Crew' }}
                />
                <Tab.Screen
                    name="Events"
                    component={ActivitiesScreen}
                    options={{ title: 'Events' }}
                />
            </Tab.Navigator>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    tabContainer: {
        flexDirection: 'row',
        backgroundColor: '#F8F9FA', // Light grey container
        marginHorizontal: 16,
        marginVertical: 8,
        padding: 4,
        borderRadius: 24, // Pill shape container
    },
    tabButton: {
        flex: 1,
        alignItems: 'center',
        paddingVertical: 10,
        borderRadius: 20,
    },
    tabButtonActive: {
        backgroundColor: '#FFFFFF',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.1,
        shadowRadius: 2,
        elevation: 2,
    },
    tabText: {
        fontSize: 14,
        fontWeight: '600',
    },
    tabTextActive: {
        color: '#7C4DFF', // Purple active text
        fontWeight: '700',
    },
    tabTextInactive: {
        color: '#9E9E9E',
    },
    badgeDot: {
        position: 'absolute',
        top: -4,
        right: -8,
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#FF5252',
    }
});
