import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';

interface MoodCardProps {
    mood: string;
    description: string;
    timeAgo: string;
    emoji: string;
    colors: string[];
    borderColor?: string;
    onPress?: () => void;
}

export default function MoodCard({
    mood,
    description,
    timeAgo,
    emoji,
    colors,
    borderColor = 'transparent',
    onPress
}: MoodCardProps) {
    return (
        <TouchableOpacity
            style={[styles.touchable, { borderColor }]}
            onPress={onPress}
            activeOpacity={0.9}
        >
            <LinearGradient
                colors={colors as any}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.container}
            >
                <View style={styles.emojiContainer}>
                    <Text style={styles.emoji}>{emoji}</Text>
                </View>
                <View style={styles.content}>
                    <View style={styles.header}>
                        <Text style={styles.moodTitle}>{mood}</Text>
                        <Text style={styles.timeAgo}>{timeAgo}</Text>
                    </View>
                    <Text style={styles.description} numberOfLines={1}>{description}</Text>
                    {/* Progress bar line simulated as in screenshot */}
                    <View style={styles.progressBarBg}>
                        <View style={[styles.progressBarFill, { width: '60%', backgroundColor: 'rgba(0,0,0,0.1)' }]} />
                    </View>
                </View>
            </LinearGradient>
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    touchable: {
        marginBottom: 12,
        borderRadius: 24,
        borderWidth: 1,
        borderColor: 'transparent',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 10,
        elevation: 3,
    },
    container: {
        flexDirection: 'row',
        padding: 16,
        borderRadius: 24,
        alignItems: 'center',
    },
    emojiContainer: {
        width: 56,
        height: 56,
        borderRadius: 28,
        backgroundColor: 'rgba(255,255,255,0.7)',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
    },
    emoji: {
        fontSize: 32,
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
    moodTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#1A1A1A',
    },
    timeAgo: {
        fontSize: 12,
        color: 'rgba(0,0,0,0.5)',
        fontWeight: '500',
    },
    description: {
        fontSize: 14,
        color: 'rgba(0,0,0,0.6)',
        marginBottom: 12,
    },
    progressBarBg: {
        height: 4,
        backgroundColor: 'rgba(255,255,255,0.4)',
        borderRadius: 2,
        width: '100%',
    },
    progressBarFill: {
        height: 4,
        borderRadius: 2,
    }
});
