import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Heart, Star } from 'lucide-react-native';

interface PersonCardProps {
    name: string;
    relation: string;
    emoji: string;
    vibeScore: number;
    relationType: 'BESTIE' | 'CRUSH' | 'FAMILY' | 'WORK';
    colors: string[];
    onPress?: () => void;
}

export default function PersonCard({
    name,
    relation,
    emoji,
    vibeScore,
    relationType,
    colors,
    onPress
}: PersonCardProps) {

    // Helper to get relation badge styling
    const getBadgeStyle = () => {
        switch (relationType) {
            case 'BESTIE': return { label: 'BESTIE', icon: Heart, color: '#E91E63' };
            case 'CRUSH': return { label: 'CRUSH', icon: Star, color: '#9C27B0' };
            case 'FAMILY': return { label: 'FAMILY', icon: null, color: '#555' };
            case 'WORK': return { label: 'WORK', icon: null, color: '#2196F3' };
            default: return { label: relationType, icon: null, color: '#555' };
        }
    };

    const badge = getBadgeStyle();
    const BadgeIcon = badge.icon;

    return (
        <TouchableOpacity
            style={styles.touchable}
            onPress={onPress}
            activeOpacity={0.9}
        >
            <LinearGradient
                colors={colors as any}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.container}
            >
                <View style={styles.avatarContainer}>
                    <Text style={styles.avatar}>{emoji}</Text>
                </View>

                <Text style={styles.name}>{name}</Text>

                <View style={styles.badgeContainer}>
                    {BadgeIcon && <BadgeIcon size={10} color={badge.color} fill={badge.color} style={{ marginRight: 4 }} />}
                    <Text style={[styles.badgeText, { color: badge.color }]}>{badge.label}</Text>
                </View>

                <View style={styles.vibeContainer}>
                    <Text style={styles.vibeLabel}>VIBE</Text>
                    <Text style={styles.vibeScore}>{vibeScore}%</Text>
                </View>
                <View style={styles.progressBarBg}>
                    <View style={[styles.progressBarFill, { width: `${vibeScore}%`, backgroundColor: badge.color === '#555' ? '#4CAF50' : '#4CAF50' }]} />
                </View>
            </LinearGradient>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    touchable: {
        flex: 1,
        margin: 6,
        borderRadius: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 4,
    },
    container: {
        flex: 1,
        borderRadius: 24,
        padding: 16,
        paddingVertical: 24,
        alignItems: 'center',
    },
    avatarContainer: {
        width: 72,
        height: 72,
        borderRadius: 36,
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 12,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.5)',
    },
    avatar: {
        fontSize: 40,
    },
    name: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1A1A1A',
        marginBottom: 6,
    },
    badgeContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        marginBottom: 20,
    },
    badgeText: {
        fontSize: 10,
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    vibeContainer: {
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 6,
    },
    vibeLabel: {
        fontSize: 10,
        color: 'rgba(0,0,0,0.6)',
        fontWeight: '600',
    },
    vibeScore: {
        fontSize: 10,
        color: 'rgba(0,0,0,0.6)',
        fontWeight: '600',
    },
    progressBarBg: {
        width: '100%',
        height: 6,
        backgroundColor: 'rgba(255,255,255,0.4)',
        borderRadius: 3,
    },
    progressBarFill: {
        height: 6,
        borderRadius: 3,
    }
});
