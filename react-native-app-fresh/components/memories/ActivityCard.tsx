import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Flame } from 'lucide-react-native';

interface ActivityCardProps {
    name: string;
    count: number;
    lastActive: string;
    emoji: string;
    colors: string[];
    streak?: boolean;
    onPress?: () => void;
}

export default function ActivityCard({
    name,
    count,
    lastActive,
    emoji,
    colors,
    streak,
    onPress
}: ActivityCardProps) {
    return (
        <TouchableOpacity
            style={styles.touchable}
            onPress={onPress}
            activeOpacity={0.9}
        >
            <LinearGradient
                colors={colors as any}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.container}
            >
                <View style={styles.iconContainer}>
                    <Text style={styles.icon}>{emoji}</Text>
                </View>

                <View style={styles.content}>
                    <View style={styles.header}>
                        <Text style={styles.name}>{name}</Text>
                        {streak && (
                            <View style={styles.streakBadge}>
                                <Flame size={10} color="#FF5722" fill="#FF5722" style={{ marginRight: 4 }} />
                                <Text style={styles.streakText}>HOT STREAK</Text>
                            </View>
                        )}
                    </View>
                    <Text style={styles.details}>{count} entries • Last: {lastActive}</Text>
                </View>
            </LinearGradient>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    touchable: {
        marginBottom: 12,
        borderRadius: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.08,
        shadowRadius: 10,
        elevation: 4,
    },
    container: {
        flexDirection: 'row',
        padding: 16,
        borderRadius: 24,
        alignItems: 'center',
    },
    iconContainer: {
        width: 56,
        height: 56,
        borderRadius: 16,
        backgroundColor: 'rgba(255,255,255,0.8)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    icon: {
        fontSize: 30,
    },
    content: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    name: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1A1A1A',
    },
    details: {
        fontSize: 13,
        color: 'rgba(0,0,0,0.6)',
        fontWeight: '600',
    },
    streakBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF3E0',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
    },
    streakText: {
        fontSize: 10,
        color: '#FF5722',
        fontWeight: 'bold',
    },
});
