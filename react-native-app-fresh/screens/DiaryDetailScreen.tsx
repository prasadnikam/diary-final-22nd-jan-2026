// ... imports
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert } from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { theme } from '../constants/theme';
import { JournalEntry, Mood } from '../types';
import { MiniAudioPlayer } from '../components/MiniAudioPlayer';
import { SimpleBottomSheet } from '../components/SimpleBottomSheet';
import { useAuth } from '../contexts/AuthContext';

const moodConfig: Record<string, { emoji: string; label: string; color: string; bg: string }> = {
    [Mood.GREAT]: { emoji: '🤩', label: 'POSITIVE', color: '#B45309', bg: '#FEF3C7' }, // Amber/Yellowish
    [Mood.GOOD]: { emoji: '🙂', label: 'POSITIVE', color: '#15803D', bg: '#DCFCE7' },
    [Mood.NEUTRAL]: { emoji: '😐', label: 'NEUTRAL', color: '#374151', bg: '#F3F4F6' },
    [Mood.STRESSED]: { emoji: '😫', label: 'NEGATIVE', color: '#B91C1C', bg: '#FEE2E2' },
    [Mood.BAD]: { emoji: '😢', label: 'NEGATIVE', color: '#7F1D1D', bg: '#FEE2E2' },
};

export default function DiaryDetailScreen() {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<any>();
    const route = useRoute();
    const { user } = useAuth();
    const params = route.params as { entry: JournalEntry } | undefined;
    const entry = params?.entry;

    if (!entry) {
        return (
            <View style={[styles.container, { paddingTop: insets.top, alignItems: 'center', justifyContent: 'center' }]}>
                <Text>Entry not found</Text>
                <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginTop: 20, padding: 10 }}>
                    <Text style={{ color: theme.colors.primary }}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }
    const [isOptionsVisible, setIsOptionsVisible] = useState(false);

    const moodData = moodConfig[entry.mood] || moodConfig[Mood.NEUTRAL];

    // Helper to split title and body
    const getParts = (text: string) => {
        const clean = text.replace(/<[^>]*>?/gm, '').trim();
        const firstLineEnd = clean.indexOf('\n');
        if (firstLineEnd === -1) return { title: clean, body: '' };
        return {
            title: clean.substring(0, firstLineEnd).trim(),
            body: clean.substring(firstLineEnd).trim()
        };
    };

    const { title, body } = getParts(entry.content);

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return {
            dateStr: date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }),
            timeStr: date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false })
        };
    };

    const { dateStr, timeStr } = formatDate(entry.date);

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color="#374151" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>MEMORY DETAILS</Text>
                <TouchableOpacity
                    style={styles.menuButton}
                    onPress={() => setIsOptionsVisible(true)}
                >
                    <Ionicons name="ellipsis-horizontal" size={24} color="#374151" />
                </TouchableOpacity>
            </View>

            <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>

                {/* Mood Banner Area */}
                <View style={[styles.moodHero, { backgroundColor: moodData.bg || '#FEF3C7' }]}>
                    <View style={styles.emojiContainer}>
                        <Text style={styles.largeEmoji}>{moodData.emoji}</Text>
                    </View>
                    <View style={styles.moodBadgeContainer}>
                        <View style={styles.moodBadge}>
                            <Text style={styles.moodBadgeText}>Mood Analysis: {moodData.label}</Text>
                        </View>
                    </View>
                </View>

                {/* Content Area */}
                <View style={styles.bodyContainer}>
                    <View style={styles.metaRow}>
                        <Ionicons name="calendar-outline" size={16} color="#94A3B8" />
                        <Text style={styles.metaText}>{dateStr}</Text>
                        <Ionicons name="time-outline" size={16} color="#94A3B8" style={{ marginLeft: 12 }} />
                        <Text style={styles.metaText}>{timeStr}</Text>
                    </View>

                    <Text style={styles.title}>{title}</Text>

                    {entry.tags && entry.tags.length > 0 && (
                        <View style={styles.tagsRow}>
                            {entry.tags.map((tag, i) => (
                                <View key={i} style={styles.tag}>
                                    <Text style={styles.tagText}>#{tag}</Text>
                                </View>
                            ))}
                        </View>
                    )}

                    {!entry.tags || entry.tags.length === 0 && (
                        <View style={styles.tagsRow}>
                            <View style={styles.tag}>
                                <Text style={styles.tagText}>#initial</Text>
                            </View>
                        </View>
                    )}

                    <Text style={styles.bodyText}>{body}</Text>

                    {/* Attachments - Real Images */}
                    {entry.attachments && entry.attachments.length > 0 && (
                        <View style={styles.attachmentsSection}>
                            {entry.attachments.map((att, index) => {
                                if (att.type === 'image') {
                                    return (
                                        <Image
                                            key={index}
                                            source={{ uri: att.url }}
                                            style={styles.attachmentImage}
                                            resizeMode="cover"
                                        />
                                    );
                                }
                                return null;
                            })}
                        </View>
                    )}

                    {/* AI Reflection Card */}
                    {entry.aiReflection && (
                        <View style={styles.reflectionCard}>
                            <View style={styles.reflectionHeader}>
                                <Ionicons name="sparkles" size={20} color="#6366F1" />
                                <Text style={styles.reflectionTitle}>AI Reflection</Text>
                            </View>
                            <Text style={styles.reflectionText}>{entry.aiReflection}</Text>
                        </View>
                    )}

                </View>
            </ScrollView>

            {/* Post to Feed Button (Floating) */}
            <View style={styles.footer}>
                <TouchableOpacity style={styles.postButton} onPress={() => {
                    // Handle post to feed logic
                    // Corrected navigation: MainTab 'Diary' -> Tab 'Feed'
                    navigation.navigate('Diary', { screen: 'Feed', params: { fromEntry: entry } } as any);
                }}>
                    <Ionicons name="heart-outline" size={24} color="#3B82F6" style={{ marginRight: 16 }} />
                    <View style={styles.divider} />
                    <Ionicons name="navigate-outline" size={20} color="#3B82F6" style={{ marginRight: 8 }} />
                    <Text style={styles.postButtonText}>POST TO FEED</Text>
                </TouchableOpacity>
            </View>

            <SimpleBottomSheet
                visible={isOptionsVisible}
                onClose={() => setIsOptionsVisible(false)}
                title="Memory Options"
                actions={[
                    {
                        text: 'Analyze Memory',
                        icon: 'analytics-outline',
                        subtitle: 'Extract feelings and people',
                        onPress: async () => {
                            // Trigger analysis
                            const { extractEntities } = require('../services/geminiService');
                            const { saveExtractedEntities, getAllEntities } = require('../services/database');
                            const { scheduleAnalysisNotification } = require('../services/notificationService');

                            try {
                                // Show loading indicator in a real app, here simple alert
                                Alert.alert('Analyzing', 'Extracting insights from your memory...');
                                if (!user) return;

                                // Get known entities context
                                const existingEntities = await getAllEntities(user.id);
                                const knownNames = existingEntities.map((e: any) => e.name);

                                const data = await extractEntities(entry.content, knownNames);
                                await saveExtractedEntities(user.id, entry.id, entry.date, data);

                                // Notify user
                                await scheduleAnalysisNotification('New people & feelings found!');
                                Alert.alert('Success', 'Memory analyzed! Check your Memories tab for new people and feelings.');
                            } catch (e) {
                                console.error(e);
                                Alert.alert('Error', 'Analysis failed.');
                            }
                        }
                    },
                    {
                        text: 'Edit Memory',
                        icon: 'create-outline',
                        onPress: () => {
                            // Navigate back to Diary (Tab) inside Diary (Stack) and pass ID to open editor
                            // Since Stack 'Diary' contains TabNavigator which has 'Diary' tab
                            navigation.navigate('Diary', {
                                screen: 'Diary',
                                params: { openEditorForId: entry.id }
                            });
                        }
                    },
                    {
                        text: 'Cancel',
                        icon: 'close-outline',
                        type: 'cancel',
                        onPress: () => {
                            // Close handled by wrapper
                        }
                    }
                ]}
            />

        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#fff',
        zIndex: 10,
    },
    backButton: {
        padding: 8,
        borderRadius: 20,
        backgroundColor: '#F3F4F6',
    },
    headerTitle: {
        fontSize: 14,
        fontWeight: '700',
        letterSpacing: 1,
        color: '#111827',
    },
    menuButton: {
        padding: 8,
    },
    scrollView: {
        flex: 1,
    },
    content: {
        paddingBottom: 100, // Space for footer
    },
    moodHero: {
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 40,
        backgroundColor: '#FEF3C7', // Fallback
        borderBottomLeftRadius: 0,
        borderBottomRightRadius: 0,
    },
    emojiContainer: {
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 8,
        elevation: 4,
    },
    largeEmoji: {
        fontSize: 80,
    },
    moodBadgeContainer: {
        position: 'absolute',
        bottom: -14,
        zIndex: 10,
    },
    moodBadge: {
        backgroundColor: '#FFF7ED',
        paddingHorizontal: 16,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#FED7AA',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    moodBadgeText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#9A3412',
    },
    bodyContainer: {
        padding: 24,
        paddingTop: 32,
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    metaText: {
        fontSize: 14,
        color: '#94A3B8',
        marginLeft: 6,
        fontWeight: '500',
    },
    title: {
        fontSize: 28, // Reduced from 32
        fontWeight: '700', // Reduced from 800
        color: '#0F172A',
        marginBottom: 12,
        lineHeight: 34,
    },
    tagsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
        marginBottom: 20,
    },
    tag: {
        backgroundColor: '#F1F5F9', // Light gray/blue
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20, // Pill shape
    },
    tagText: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '600',
    },
    bodyText: {
        fontSize: 16, // Reduced from 18, normal weight
        lineHeight: 24, // Tighter line height
        color: '#334155',
        marginBottom: 32,
    },
    attachmentsSection: {
        marginBottom: 32,
    },
    attachmentImage: {
        width: '100%',
        height: 240,
        borderRadius: 24,
        marginBottom: 16,
    },
    fileAttachment: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    fileName: {
        marginLeft: 12,
        fontSize: 15,
        color: '#334155',
        fontWeight: '500',
    },
    reflectionCard: {
        backgroundColor: '#EFF6FF',
        borderRadius: 20,
        padding: 24,
        borderWidth: 1,
        borderColor: '#DBEAFE',
    },
    reflectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    reflectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#1E40AF',
        marginLeft: 8,
    },
    reflectionText: {
        fontSize: 16,
        lineHeight: 26,
        color: '#1E3A8A',
        opacity: 0.9,
    },
    footer: {
        position: 'absolute',
        bottom: 30,
        left: 0,
        right: 0,
        alignItems: 'center',
    },
    postButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 30,
        shadowColor: '#3B82F6',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: 0.2,
        shadowRadius: 16,
        elevation: 8,
    },
    postButtonText: {
        fontSize: 14,
        fontWeight: '800',
        color: '#3B82F6',
        letterSpacing: 0.5,
    },
    divider: {
        width: 1,
        height: 24,
        backgroundColor: '#E2E8F0',
        marginHorizontal: 16,
    }
});
