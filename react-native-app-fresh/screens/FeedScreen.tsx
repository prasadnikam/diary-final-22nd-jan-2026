import React, { useCallback, useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    FlatList,
    Image,
    TouchableOpacity,
    RefreshControl,
    ActivityIndicator
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useFocusEffect, useNavigation, useRoute } from '@react-navigation/native';
import { FeedPost, Mood } from '../types';
import { getAllFeeds, generateFeedFromEntry } from '../services/feedService';
import { theme } from '../constants/theme';

const FeedCard = ({ item }: { item: FeedPost }) => {
    const navigation = useNavigation<any>();

    // Fallback user if not present
    const user = item.user || {
        name: 'My Diary',
        handle: '@mydiary',
        avatar: 'https://api.dicebear.com/9.x/avataaars/png?seed=Felix'
    };

    return (
        <TouchableOpacity
            style={styles.card}
            activeOpacity={0.8}
            onPress={() => navigation.navigate('FeedDetail', { feed: item })}
        >
            <View style={styles.cardHeader}>
                <View style={styles.avatarContainer}>
                    <Image
                        source={{ uri: user.avatar }}
                        style={styles.avatar}
                    />
                </View>
                <View style={styles.headerContent}>
                    <View style={styles.headerTop}>
                        <Text style={styles.displayName}>{user.name}</Text>
                        <View style={styles.proBadge}>
                            <Text style={styles.proText}>PRO</Text>
                        </View>
                        <Text style={styles.dot}>·</Text>
                        <Text style={styles.handle}>{user.handle}</Text>
                        <Text style={styles.dot}>·</Text>
                        <Text style={styles.date}>{new Date(item.timestamp).toLocaleDateString()}</Text>
                    </View>

                    {/* Title/Mood if desired, or just part of caption. Design shows Title + Emoji */}
                    <Text style={styles.postTitle}>{item.moodTag} Vibes 🌮</Text>

                    <Text style={styles.content}>{item.caption}</Text>

                    {/* Image Section */}
                    {item.images && item.images.length > 0 && (
                        <View style={styles.mediaContainer}>
                            <Image
                                source={{ uri: item.images[0].uri }}
                                style={styles.postImage}
                                resizeMode="cover"
                            />
                            {/* Icon overlay just for style */}
                            <View style={styles.imageIconOverlay}>
                                <Ionicons name="image" size={24} color="#fff" />
                            </View>
                        </View>
                    )}

                    {/* Audio Section - Simple visualization for valid audio */}
                    {item.audio && (
                        <View style={styles.audioContainer}>
                            <View style={styles.playButtonCircle}>
                                <Ionicons name="play" size={20} color="#fff" />
                            </View>
                            {/* Dummy waveform visual */}
                            <View style={styles.waveform}>
                                {[...Array(15)].map((_, i) => (
                                    <View
                                        key={i}
                                        style={[
                                            styles.waveBar,
                                            { height: Math.random() * 16 + 8 }
                                        ]}
                                    />
                                ))}
                            </View>
                            <Text style={styles.audioDuration}>0:42</Text>
                        </View>
                    )}

                    {item.moodTag && (
                        <Text style={styles.hashtag}>#{item.moodTag.toLowerCase()}</Text>
                    )}

                    <View style={styles.actions}>
                        <TouchableOpacity style={styles.actionButton}>
                            <Ionicons name="chatbubble-outline" size={18} color="#64748B" />
                            <Text style={styles.actionText}>Comment</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.actionButton}>
                            <Ionicons name={item.isLiked ? "heart" : "heart-outline"} size={18} color={item.isLiked ? "#EF4444" : "#64748B"} />
                            <Text style={styles.actionText}>{item.isLiked ? 'Liked' : 'Like'}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.actionButton}>
                            <Ionicons name="share-outline" size={18} color="#64748B" />
                        </TouchableOpacity>
                    </View>
                </View>
            </View>
        </TouchableOpacity>
    );
};

import { useAuth } from '../contexts/AuthContext';

export default function FeedScreen() {
    const { user } = useAuth();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<any>();
    const [feeds, setFeeds] = useState<FeedPost[]>([]);
    const [loading, setLoading] = useState(false);

    const route = useRoute<any>();
    const [generating, setGenerating] = useState(false);

    const loadFeeds = async () => {
        if (!user) return;
        setLoading(true);
        try {
            const data = await getAllFeeds(user.id);
            setFeeds(data);
        } catch (error) {
            console.error('Error loading feeds:', error);
        } finally {
            setLoading(false);
        }
    };

    useFocusEffect(
        useCallback(() => {
            const checkAndGenerate = async () => {
                if (route.params?.fromEntry && user) {
                    setGenerating(true);
                    try {
                        const newFeed = await generateFeedFromEntry(user.id, route.params.fromEntry, true);
                        if (newFeed) {
                            // Clear the param so we don't retry unnecessarily (though service handles it)
                            navigation.setParams({ fromEntry: undefined });
                        }
                    } catch (err) {
                        console.error("Failed to generate feed from entry", err);
                    } finally {
                        setGenerating(false);
                    }
                }
                // Always load feeds after potential generation
                if (user) {
                    loadFeeds();
                }
            };

            checkAndGenerate();
        }, [route.params?.fromEntry, user])
    );

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Home</Text>
            </View>

            {generating && (
                <View style={styles.generatingContainer}>
                    <ActivityIndicator size="small" color={theme.colors.primary} />
                    <Text style={styles.generatingText}>Generating visual for your circle...</Text>
                </View>
            )}

            <FlatList
                data={feeds}
                renderItem={({ item }) => <FeedCard item={item} />}
                keyExtractor={(item) => item.id}
                refreshControl={<RefreshControl refreshing={loading} onRefresh={loadFeeds} />}
                contentContainerStyle={[styles.listContent, feeds.length === 0 && { flex: 1, justifyContent: 'center' }]}
                ItemSeparatorComponent={() => <View style={styles.separator} />}
                ListEmptyComponent={() => (
                    <View style={styles.emptyContainer}>
                        <View style={styles.emptyIconContainer}>
                            <Ionicons name="sparkles" size={48} color="#CBD5E1" />
                        </View>
                        <Text style={styles.emptyTitle}>It's quiet here...</Text>
                        <Text style={styles.emptyText}>
                            Socrates is waiting to read your thoughts. Write your first journal entry to kickstart the conversation!
                        </Text>
                        <TouchableOpacity
                            style={styles.emptyButton}
                            onPress={() => navigation.navigate('Diary', {
                                screen: 'Diary',
                                params: { openNewEntry: true }
                            })}
                        >
                            <Text style={styles.emptyButtonText}>Write an Entry</Text>
                        </TouchableOpacity>
                    </View>
                )}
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
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    headerTitle: {
        fontSize: 22,
        fontWeight: 'bold',
        color: '#0F172A',
    },

    listContent: {
        paddingBottom: 100, // Increased for tab bar clearance
    },
    separator: {
        height: 1,
        backgroundColor: '#F1F5F9',
    },
    // Card Styles
    card: {
        paddingHorizontal: 16,
        paddingVertical: 12,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    cardHeader: {
        flexDirection: 'row',
    },
    avatarContainer: {
        marginRight: 10,
    },
    avatar: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#F1F5F9',
    },
    headerContent: {
        flex: 1,
    },
    headerTop: {
        flexDirection: 'row',
        alignItems: 'center',
        flexWrap: 'wrap',
    },
    displayName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0F172A',
        marginRight: 6,
    },
    proBadge: {
        backgroundColor: '#EFF6FF',
        paddingHorizontal: 4,
        paddingVertical: 1,
        borderRadius: 4,
        marginRight: 6,
    },
    proText: {
        color: '#3B82F6',
        fontSize: 10,
        fontWeight: 'bold',
    },
    handle: {
        fontSize: 14,
        color: '#64748B',
    },
    dot: {
        fontSize: 14,
        color: '#64748B',
        marginHorizontal: 3,
    },
    date: {
        fontSize: 14,
        color: '#64748B',
    },
    postTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0F172A',
        marginTop: 2,
    },
    content: {
        fontSize: 15,
        lineHeight: 22,
        color: '#334155',
        marginTop: 4,
        marginBottom: 8,
    },
    mediaContainer: {
        width: '100%',
        height: 180,
        backgroundColor: '#F1F5F9', // Placeholder color like design
        borderRadius: 16,
        marginBottom: 10,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
    },
    postImage: {
        width: '100%',
        height: '100%',
    },
    imageIconOverlay: {
        position: 'absolute',
        opacity: 0.8
    },
    audioContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        padding: 10,
        borderRadius: 12,
        marginBottom: 10,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    playButtonCircle: {
        width: 32,
        height: 32,
        borderRadius: 16,
        backgroundColor: '#0F172A',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    waveform: {
        flex: 1,
        flexDirection: 'row',
        alignItems: 'center',
        height: 24,
        gap: 3,
    },
    waveBar: {
        width: 3,
        backgroundColor: '#94A3B8',
        borderRadius: 2,
    },
    audioDuration: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '600',
        marginLeft: 8,
    },
    hashtag: {
        color: '#3B82F6',
        fontSize: 14,
        fontWeight: '500',
        marginBottom: 10,
    },
    actions: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingRight: 10,
        marginTop: 4,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    actionText: {
        fontSize: 13,
        color: '#64748B',
        marginLeft: 6,
    },
    generatingContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        paddingVertical: 12,
        backgroundColor: '#F0F9FF',
        gap: 8,
    },
    generatingText: {
        fontSize: 14,
        color: '#0284C7',
        fontWeight: '600',
    },
    emptyContainer: {
        alignItems: 'center',
        paddingHorizontal: 40,
        justifyContent: 'center',
    },
    emptyIconContainer: {
        marginBottom: 20,
        backgroundColor: '#F8FAFC',
        padding: 24,
        borderRadius: 50,
    },
    emptyTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#0F172A',
        marginBottom: 8,
    },
    emptyText: {
        fontSize: 15,
        color: '#64748B',
        textAlign: 'center',
        lineHeight: 22,
        marginBottom: 24,
    },
    emptyButton: {
        backgroundColor: '#0F172A',
        paddingHorizontal: 24,
        paddingVertical: 12,
        borderRadius: 24,
    },
    emptyButtonText: {
        color: '#fff',
        fontSize: 14,
        fontWeight: 'bold',
    },
});
