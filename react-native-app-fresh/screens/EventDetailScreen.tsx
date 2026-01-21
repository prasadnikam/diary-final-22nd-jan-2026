import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, Repeat } from 'lucide-react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { getEntityInteractions } from '../services/database';
import { useAuth } from '../contexts/AuthContext';

export default function EventDetailScreen() {
    const navigation = useNavigation();
    const route = useRoute();
    const { user } = useAuth();
    const { id, name, count, emoji, bgColor, themeColor } = route.params as any; // Initial data

    const [interactions, setInteractions] = useState<any[]>([]);

    useFocusEffect(
        useCallback(() => {
            loadInteractions();
        }, [])
    );

    const loadInteractions = async () => {
        if (!id || !user) return;
        const data = await getEntityInteractions(user.id, id);
        setInteractions(data);
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    };

    // Determine theme colors based on activity type for visual consistency with list
    let primaryColor = themeColor || '#EF5350';
    if (name === 'Karaoke') primaryColor = '#5C6BC0';
    if (name === 'Gym') primaryColor = '#EF5350';

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: primaryColor }]} edges={['top']}>
            <ScrollView contentContainerStyle={{ paddingBottom: 40, flexGrow: 1 }}>

                {/* Header */}
                <View style={[styles.header, { backgroundColor: primaryColor }]}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <ArrowLeft size={24} color="#FFFFFF" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>ACTIVITY</Text>
                    <View style={styles.navPlaceholder} />
                </View>

                {/* Hero Section */}
                <View style={styles.heroSection}>
                    <View style={styles.emojiContainer}>
                        <Text style={styles.emoji}>{emoji}</Text>
                    </View>
                    <Text style={styles.activityName}>{name.toUpperCase()}</Text>

                    <View style={styles.statsRow}>
                        <Repeat size={14} color="#FFFFFF" style={{ marginRight: 6, opacity: 0.8 }} />
                        <Text style={styles.statsText}>{count} times total</Text>
                    </View>
                </View>

                {/* Content Sheet (White Background) */}
                <View style={styles.contentSheet}>
                    <View style={styles.sheetHeader}>
                        <View style={styles.dot} />
                        <Text style={styles.sheetTitle}>HISTORY</Text>
                    </View>

                    {interactions.length === 0 ? (
                        <Text style={{ color: '#9CA3AF', fontStyle: 'italic' }}>No history recorded yet.</Text>
                    ) : (
                        interactions.map((item, index) => (
                            <View key={item.id || index} style={styles.historyCard}>
                                <Text style={styles.dateText}>{formatDate(item.date)}</Text>
                                <Text style={styles.historyContent}>{item.snippet}</Text>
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
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        color: 'rgba(255,255,255,0.7)',
        fontWeight: 'bold',
        letterSpacing: 1,
        fontSize: 12,
        textTransform: 'uppercase',
    },
    navPlaceholder: {
        width: 40,
    },
    heroSection: {
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 40,
    },
    emojiContainer: {
        marginBottom: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 5,
    },
    emoji: {
        fontSize: 80,
    },
    activityName: {
        fontSize: 48, // Big and bold like screenshot
        fontWeight: '900', // Heavy italic feel
        fontStyle: 'italic',
        color: '#FFFFFF',
        marginBottom: 8,
        letterSpacing: -1,
    },
    statsRow: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    statsText: {
        color: '#FFFFFF',
        fontSize: 16,
        fontWeight: '500',
        opacity: 0.9,
    },
    contentSheet: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        padding: 24,
        minHeight: 500,
    },
    sheetHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 24,
        paddingLeft: 8,
    },
    dot: {
        width: 6,
        height: 6,
        borderRadius: 3,
        backgroundColor: '#BDBDBD',
        marginRight: 10,
    },
    sheetTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#9E9E9E',
        letterSpacing: 1,
        textTransform: 'uppercase',
    },
    historyCard: {
        backgroundColor: '#F9FAFB',
        borderRadius: 16,
        padding: 20,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#F3F4F6',
    },
    dateText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#9E9E9E',
        marginBottom: 8,
        textTransform: 'uppercase',
    },
    historyContent: {
        fontSize: 18,
        fontWeight: '600',
        color: '#111827',
    }
});
