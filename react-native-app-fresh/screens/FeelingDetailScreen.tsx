import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Zap } from 'lucide-react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { getEntityInteractions } from '../services/database';
import { useAuth } from '../contexts/AuthContext';

export default function FeelingDetailScreen() {
    const navigation = useNavigation();
    const route = useRoute();
    const { user } = useAuth();
    const { mood } = route.params as any; // Initial data

    const [interactions, setInteractions] = useState<any[]>([]);

    useFocusEffect(
        useCallback(() => {
            loadInteractions();
        }, [])
    );

    const loadInteractions = async () => {
        if (!mood?.id || !user) return;
        const data = await getEntityInteractions(user.id, mood.id);
        setInteractions(data);
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    };

    const getSentimentLabel = (score: number) => {
        if (score > 0.6) return 'POSITIVE';
        if (score < 0.4) return 'NEGATIVE';
        return 'NEUTRAL';
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: mood.color || '#FFC107' }]} edges={['top']}>
            <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <ArrowLeft size={24} color="#FFFFFF" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>MEMORIES</Text>
                    <View style={styles.statusDot} />
                </View>

                {/* Mood Info */}
                <View style={styles.moodSection}>
                    <View style={styles.emojiContainer}>
                        <Text style={styles.emoji}>{mood.emoji}</Text>
                    </View>
                    <Text style={styles.moodName}>{mood.mood}</Text>
                    <View style={styles.timeRow}>
                        <View style={{ width: 14, height: 14, borderRadius: 7, borderWidth: 1.5, borderColor: '#FFF', marginRight: 6 }} />
                        <Text style={styles.lastSeen}>{mood.timeAgo}</Text>
                    </View>
                </View>

                {/* Main Content Card */}
                <View style={styles.contentCard}>

                    {/* Current Context Card */}
                    <View style={styles.contextCard}>
                        <View style={styles.contextHeader}>
                            <Text style={styles.contextLabel}>CURRENT CONTEXT</Text>
                            <View style={styles.intensityBadge}>
                                <Zap size={10} color="#8D6E63" fill="#8D6E63" style={{ marginRight: 4 }} />
                                <Text style={styles.intensityText}>Intensity 8/10</Text>
                            </View>
                        </View>
                        <Text style={styles.contextText}>"{mood.description}"</Text>
                    </View>

                    {/* Timeline Feed */}
                    <Text style={styles.logHeader}>•  TIMELINE FEED</Text>

                    {interactions.length === 0 ? (
                        <Text style={{ color: '#9CA3AF', fontStyle: 'italic' }}>No timeline entries yet.</Text>
                    ) : (
                        interactions.map((item, index) => (
                            <View key={item.id || index} style={styles.timelineItem}>
                                <View style={{ width: 40, marginRight: 10 }}>
                                    <Text style={styles.dateText}>{formatDate(item.date)}</Text>
                                </View>

                                <View style={styles.timelineContainer}>
                                    <View style={styles.leftLineCol}>
                                        <View style={styles.greenDot} />
                                        {index !== interactions.length - 1 && <View style={styles.verticalLine} />}
                                    </View>

                                    <View style={styles.feedCard}>
                                        <Text style={styles.feedContent}>{item.snippet}</Text>
                                        <View style={styles.feedFooter}>
                                            <Text style={styles.loggedVia}>Logged via Mobile</Text>
                                            <Text style={styles.sentimentText}>{getSentimentLabel(item.sentiment)}</Text>
                                        </View>
                                    </View>
                                </View>
                            </View>
                        ))
                    )}

                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 10,
    },
    backButton: {
        padding: 8,
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 20,
    },
    headerTitle: {
        color: 'rgba(255,255,255,0.6)',
        fontWeight: 'bold',
        letterSpacing: 1,
        fontSize: 12,
    },
    statusDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        borderWidth: 1,
        borderColor: '#000',
        backgroundColor: 'transparent', // Circle outline top right
    },
    moodSection: {
        paddingHorizontal: 30,
        marginTop: 10,
        marginBottom: 30,
    },
    emojiContainer: {
        marginBottom: 10,
    },
    emoji: {
        fontSize: 50,
    },
    moodName: {
        fontSize: 42,
        fontWeight: '800',
        color: '#FFFFFF',
        marginBottom: 8,
    },
    timeRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    lastSeen: {
        color: '#FFFFFF',
        fontSize: 14,
        fontWeight: '500',
    },
    contentCard: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        padding: 24,
        minHeight: 500,
    },
    contextCard: {
        backgroundColor: '#FFFFFF',
        borderWidth: 1,
        borderColor: '#F0F0F0',
        borderRadius: 24,
        padding: 24,
        marginBottom: 32,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.02,
        shadowRadius: 8,
        elevation: 1,
    },
    contextHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    contextLabel: {
        fontSize: 12,
        color: '#9E9E9E',
        fontWeight: 'bold',
        letterSpacing: 1,
    },
    intensityBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#FFF8E1', // Light amber
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#FFE082',
    },
    intensityText: {
        fontSize: 10,
        color: '#8D6E63',
        fontWeight: 'bold',
    },
    contextText: {
        fontSize: 20,
        fontWeight: '600',
        color: '#0D0D26',
        lineHeight: 28,
    },
    logHeader: {
        fontSize: 12,
        color: '#9E9E9E',
        fontWeight: 'bold',
        letterSpacing: 1,
        marginBottom: 20,
    },
    timelineItem: {
        marginTop: 0,
    },
    dateText: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0D0D26',
        marginBottom: 8,
        width: 150,
    },
    timelineContainer: {
        flexDirection: 'row',
    },
    leftLineCol: {
        alignItems: 'center',
        marginRight: 16,
        width: 16,
    },
    greenDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#00E676', // Bright green
        marginBottom: 0,
        borderWidth: 2,
        borderColor: '#E8F5E9',
    },
    verticalLine: {
        width: 2,
        flex: 1,
        backgroundColor: '#F0F0F0',
        marginTop: 4,
        minHeight: 80,
    },
    feedCard: {
        flex: 1,
        backgroundColor: '#F8F9FA',
        borderRadius: 16,
        padding: 20,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    feedContent: {
        fontSize: 16,
        color: '#0D0D26',
        marginBottom: 20,
    },
    feedFooter: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#E0E0E0',
        paddingTop: 12,
    },
    loggedVia: {
        fontSize: 12,
        color: '#9E9E9E',
    },
    sentimentText: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#00C853',
    }
});
