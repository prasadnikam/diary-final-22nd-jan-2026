import React, { useEffect, useState, useRef } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Animated, Dimensions, Platform, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../constants/theme';
import { getEntityInteractions } from '../services/database';

const { width } = Dimensions.get('window');

import { useAuth } from '../contexts/AuthContext';

export default function EntityTimelineScreen() {
    const { user } = useAuth();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const route = useRoute<any>();
    const { entity } = route.params || {};

    const [interactions, setInteractions] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const scrollY = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (entity?.id && user) {
            loadInteractions();
        }
    }, [entity, user]);

    const loadInteractions = async () => {
        if (!user) return;
        setLoading(true);
        try {
            const data = await getEntityInteractions(user.id, entity.id);
            setInteractions(data);
        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    const getSentimentConfig = (score: number) => {
        if (score > 0.6) return { color: theme.colors.success, icon: 'happy-outline', label: 'Positive', bg: '#ecfdf5' };
        if (score < 0.4) return { color: theme.colors.error, icon: 'sad-outline', label: 'Negative', bg: '#fef2f2' };
        return { color: theme.colors.primary, icon: 'ellipse-outline', label: 'Neutral', bg: '#eff6ff' };
    };

    const getHeaderGradient = () => {
        return ['#4f46e5', '#7c3aed'] as const; // Indigo 600 -> Violet 600
    };

    if (!entity) return null;

    const renderHeader = () => {
        const headerScrollDistance = 150;
        const opacity = scrollY.interpolate({
            inputRange: [0, 100],
            outputRange: [1, 0],
            extrapolate: 'clamp',
        });
        const scale = scrollY.interpolate({
            inputRange: [-100, 0],
            outputRange: [1.2, 1],
            extrapolate: 'clamp',
        });
        const titleOpacity = scrollY.interpolate({
            inputRange: [80, 120],
            outputRange: [0, 1],
            extrapolate: 'clamp',
        });

        return (
            <View style={styles.headerContainer}>
                <LinearGradient
                    colors={getHeaderGradient()}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={[styles.headerGradient, { paddingTop: insets.top }]}
                >
                    {/* Navigation Bar */}
                    <View style={styles.navBar}>
                        <TouchableOpacity
                            onPress={() => navigation.goBack()}
                            style={styles.backButton}
                            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                        >
                            <Ionicons name="arrow-back" size={24} color="#fff" />
                        </TouchableOpacity>

                        <Animated.Text style={[styles.navTitle, { opacity: titleOpacity }]}>
                            {entity.name}
                        </Animated.Text>

                        <View style={{ width: 40 }} />
                    </View>

                    {/* Hero Content */}
                    <Animated.View style={[styles.heroContent, { opacity, transform: [{ scale }] }]}>
                        <View style={styles.avatarLarge}>
                            <Text style={styles.avatarTextLarge}>{entity.name[0].toUpperCase()}</Text>
                        </View>
                        <Text style={styles.heroTitle}>{entity.name}</Text>
                        <Text style={styles.heroSubtitle}>{entity.type} • {interactions.length} Memory Fragments</Text>
                    </Animated.View>
                </LinearGradient>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            <StatusBar barStyle="light-content" />
            {renderHeader()}

            <Animated.ScrollView
                style={styles.scrollView}
                contentContainerStyle={{ paddingTop: 260, paddingBottom: 40 }}
                onScroll={Animated.event(
                    [{ nativeEvent: { contentOffset: { y: scrollY } } }],
                    { useNativeDriver: true }
                )}
                scrollEventThrottle={16}
                showsVerticalScrollIndicator={false}
            >
                {/* Context Card - overlapping header */}
                <View style={[styles.contextCard, theme.shadows.medium]}>
                    <View style={styles.contextHeader}>
                        <View style={styles.iconContainer}>
                            <Ionicons name="bulb" size={16} color={theme.colors.primary} />
                        </View>
                        <Text style={styles.contextLabel}>CONTEXT PROFILE</Text>
                    </View>
                    <Text style={styles.contextText}>
                        {entity.accumulated_context || 'As you mention this person in your diary, AI will build a context profile here.'}
                    </Text>
                </View>

                {/* Timeline Section */}
                <View style={styles.timelineContainer}>
                    <Text style={styles.sectionHeader}>Interaction Timeline</Text>

                    {loading ? (
                        <ActivityIndicator size="large" color={theme.colors.primary} style={{ marginTop: 40 }} />
                    ) : (
                        interactions.map((interaction, index) => {
                            const config = getSentimentConfig(interaction.sentiment);
                            const isLast = index === interactions.length - 1;

                            return (
                                <View key={index} style={styles.timelineItem}>
                                    {/* Left Side: Date */}
                                    <View style={styles.leftColumn}>
                                        <Text style={styles.dateLabel}>
                                            {new Date(interaction.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                                        </Text>
                                        <Text style={styles.yearLabel}>
                                            {new Date(interaction.date).getFullYear()}
                                        </Text>
                                    </View>

                                    {/* Middle: Connector */}
                                    <View style={styles.connectorColumn}>
                                        <View style={[styles.connectorLine, { backgroundColor: isLast ? 'transparent' : '#e5e7eb' }]} />
                                        <View style={[styles.connectorDot, { borderColor: config.color }]}>
                                            <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: config.color }} />
                                        </View>
                                    </View>

                                    {/* Right: Content */}
                                    <View style={styles.rightColumn}>
                                        <View style={[styles.thoughtCard, { borderLeftColor: config.color }]}>
                                            <Text style={styles.thoughtText}>"{interaction.snippet}"</Text>
                                            <View style={styles.cardFooter}>
                                                <View style={[styles.sentimentTag, { backgroundColor: config.bg }]}>
                                                    <Ionicons name={config.icon as any} size={12} color={config.color} style={{ marginRight: 4 }} />
                                                    <Text style={[styles.sentimentLabel, { color: config.color }]}>
                                                        {config.label}
                                                    </Text>
                                                </View>
                                            </View>
                                        </View>
                                    </View>
                                </View>
                            );
                        })
                    )}

                    {!loading && interactions.length === 0 && (
                        <View style={styles.emptyState}>
                            <Text style={styles.emptyText}>No interactions recorded yet.</Text>
                        </View>
                    )}
                </View>
            </Animated.ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f8fafc',
    },
    headerContainer: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 10,
    },
    headerGradient: {
        height: 250,
        borderBottomLeftRadius: 36,
        borderBottomRightRadius: 36,
        overflow: 'hidden',
    },
    navBar: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: theme.spacing.m,
        height: 50,
    },
    backButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255,255,255,0.2)',
        alignItems: 'center',
        justifyContent: 'center',
    },
    navTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#fff',
    },
    heroContent: {
        alignItems: 'center',
        marginTop: 10,
    },
    avatarLarge: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.15)',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
        borderWidth: 2,
        borderColor: 'rgba(255,255,255,0.4)',
        ...theme.shadows.medium,
    },
    avatarTextLarge: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#fff',
    },
    heroTitle: {
        fontSize: 28,
        fontWeight: '800',
        color: '#fff',
        letterSpacing: -0.5,
        marginBottom: 4,
    },
    heroSubtitle: {
        fontSize: 14,
        color: 'rgba(255,255,255,0.8)',
        fontWeight: '500',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    scrollView: {
        flex: 1,
    },
    contextCard: {
        marginHorizontal: theme.spacing.m,
        marginTop: -30, // Overlap the header
        backgroundColor: '#ffffff',
        borderRadius: theme.borderRadius.l,
        padding: theme.spacing.l,
        zIndex: 5,
    },
    contextHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    iconContainer: {
        width: 24,
        height: 24,
        borderRadius: 12,
        backgroundColor: '#eff6ff',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 8,
    },
    contextLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: theme.colors.text.secondary,
        letterSpacing: 1,
        textTransform: 'uppercase',
    },
    contextText: {
        ...theme.typography.body,
        color: theme.colors.text.primary,
    },
    timelineContainer: {
        paddingHorizontal: theme.spacing.m,
        paddingTop: theme.spacing.xl,
    },
    sectionHeader: {
        ...theme.typography.h3,
        color: theme.colors.text.primary,
        marginBottom: theme.spacing.l,
        marginLeft: theme.spacing.s,
    },
    timelineItem: {
        flexDirection: 'row',
        minHeight: 100,
    },
    leftColumn: {
        width: 60,
        paddingTop: 0,
        alignItems: 'flex-end',
        paddingRight: 16,
    },
    dateLabel: {
        fontSize: 14,
        fontWeight: '700',
        color: theme.colors.text.primary,
    },
    yearLabel: {
        fontSize: 12,
        color: theme.colors.text.secondary,
        marginTop: 2,
    },
    connectorColumn: {
        width: 24,
        alignItems: 'center',
    },
    connectorLine: {
        position: 'absolute',
        top: 24,
        bottom: 0,
        width: 2,
        backgroundColor: '#e5e7eb',
    },
    connectorDot: {
        width: 20,
        height: 20,
        borderRadius: 10,
        borderWidth: 2,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fff',
        zIndex: 2,
    },
    rightColumn: {
        flex: 1,
        paddingLeft: 16,
        paddingBottom: 24,
    },
    thoughtCard: {
        backgroundColor: '#ffffff',
        borderRadius: theme.borderRadius.m,
        padding: 16,
        borderLeftWidth: 4,
        ...theme.shadows.soft,
    },
    thoughtText: {
        fontSize: 15,
        color: theme.colors.text.secondary,
        lineHeight: 24,
        fontStyle: 'italic',
        marginBottom: 12,
    },
    cardFooter: {
        flexDirection: 'row',
    },
    sentimentTag: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 6,
    },
    sentimentLabel: {
        fontSize: 11,
        fontWeight: '700',
        textTransform: 'uppercase',
    },
    emptyState: {
        alignItems: 'center',
        marginTop: 20,
    },
    emptyText: {
        fontSize: 16,
        color: theme.colors.text.secondary,
        fontStyle: 'italic',
    },
});
