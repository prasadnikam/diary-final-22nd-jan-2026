import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import TopSearchBar from '../components/memories/TopSearchBar';
import MoodCard from '../components/memories/MoodCard';
import { getEntitiesByType } from '../services/database';

import { getFeelingAesthetic } from '../constants/aesthetics';

// Helper for relative time
const getTimeAgo = (dateString: string | null) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffHours < 48) return 'Yesterday';
    return date.toLocaleDateString();
};

import { useAuth } from '../contexts/AuthContext';

export default function MoodFlowScreen() {
    const { user } = useAuth();
    const navigation = useNavigation();
    const [moods, setMoods] = useState<any[]>([]);

    useFocusEffect(
        useCallback(() => {
            if (user) {
                loadMoods();
            }
        }, [user])
    );

    const loadMoods = async () => {
        if (!user) return;
        const data = await getEntitiesByType(user.id, 'FEELING');
        const formatted = data.map((item: any) => {
            const aesthetic = getFeelingAesthetic(item.name);
            const isRecent = item.lastSeen && (new Date().getTime() - new Date(item.lastSeen).getTime()) < 24 * 60 * 60 * 1000;

            return {
                id: item.id,
                mood: item.name,
                description: item.lastSnippet || 'No context available',
                timeAgo: getTimeAgo(item.lastSeen),
                emoji: aesthetic.emoji,
                colors: aesthetic.colors,
                borderColor: isRecent ? '#7C4DFF' : aesthetic.border, // Highlight recent
                isNew: isRecent
            };
        });
        setMoods(formatted);
    };

    return (
        <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom: 100 }}>
            <View style={styles.header}>
                <Text style={styles.title}>MoodFlow</Text>
                <Text style={styles.subtitle}>What's the vibe today?</Text>
            </View>

            <TopSearchBar placeholder="Search feelings..." />

            {moods.length > 0 && (
                <View style={styles.sectionHeader}>
                    <View style={styles.dot} />
                    <Text style={styles.sectionTitle}>RECENT UPDATES</Text>
                </View>
            )}

            <View style={{ paddingHorizontal: 16 }}>
                {moods.length === 0 ? (
                    <Text style={styles.emptyText}>No feelings analyzed yet. Write a diary entry and analyze it!</Text>
                ) : (
                    moods.map((item) => (
                        <View key={item.id}>
                            {item.isNew && (
                                <View style={styles.newMemoryBadge}>
                                    <Text style={styles.newMemoryText}>NEW MEMORY</Text>
                                </View>
                            )}
                            <MoodCard
                                mood={item.mood}
                                description={item.description}
                                timeAgo={item.timeAgo}
                                emoji={item.emoji}
                                colors={item.colors}
                                borderColor={item.borderColor}
                                onPress={() => (navigation as any).navigate('FeelingDetail', { mood: item })}
                            />
                        </View>
                    ))
                )}
            </View>
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 10,
    },
    title: {
        fontSize: 32,
        fontWeight: '800', // Heavy bold
        color: '#0D0D26',
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: 14,
        color: '#95969D',
        marginTop: 4,
        fontWeight: '500',
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 12,
        marginTop: 10,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#7C4DFF', // Purple dot
        marginRight: 8,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: '700',
        color: '#95969D',
        letterSpacing: 1,
    },
    newMemoryBadge: {
        position: 'absolute',
        right: 12,
        top: -10,
        backgroundColor: '#7C4DFF',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
        zIndex: 10,
    },
    newMemoryText: {
        color: 'white',
        fontSize: 10,
        fontWeight: 'bold',
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 40,
        color: '#9CA3AF',
        fontSize: 16,
    }
});
