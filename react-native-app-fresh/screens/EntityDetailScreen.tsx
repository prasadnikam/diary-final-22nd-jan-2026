import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, ActivityIndicator, TouchableOpacity } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { getAllEntities, getEntityInteractions } from '../services/database';
import { Entity, EntityInteraction } from '../types';
import { theme } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAuth } from '../contexts/AuthContext';

export default function EntityDetailScreen() {
    const { user } = useAuth();
    const insets = useSafeAreaInsets();
    const route = useRoute<any>();
    const navigation = useNavigation();
    const { entityName } = route.params;

    const [entity, setEntity] = useState<Entity | null>(null);
    const [interactions, setInteractions] = useState<EntityInteraction[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (user) {
            loadEntityData();
        }
    }, [entityName, user]);

    const loadEntityData = async () => {
        if (!user) return;
        try {
            setLoading(true);
            // 1. Find the entity by name (since we only have name from tags)
            const allEntities = await getAllEntities(user.id);
            const found = allEntities.find((e: any) => e.name.toLowerCase() === entityName.toLowerCase());

            if (found) {
                setEntity(found as any);
                // 2. Fetch timeline
                // getEntityInteractions returns lighter objects, might match EntityInteraction
                const timeline = await getEntityInteractions(user.id, found.id);
                setInteractions(timeline as any);
            }
        } catch (error) {
            console.error('Failed to load entity data', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
        );
    }

    if (!entity) {
        return (
            <View style={[styles.container, { paddingTop: insets.top }]}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color={theme.colors.text.primary} />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Not Found</Text>
                </View>
                <View style={styles.centerContent}>
                    <Text style={styles.notFoundText}>Could not find info for "{entityName}"</Text>
                </View>
            </View>
        );
    }

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                    <Ionicons name="arrow-back" size={24} color={theme.colors.text.primary} />
                </TouchableOpacity>
                <View>
                    <Text style={styles.headerTitle}>{entity.name}</Text>
                    <Text style={styles.headerSubtitle}>{entity.relationship || entity.type}</Text>
                </View>
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {/* Context Card */}
                {entity.accumulated_context && (
                    <View style={styles.contextCard}>
                        <Text style={styles.contextLabel}>CURRENT CONTEXT</Text>
                        <Text style={styles.contextText}>{entity.accumulated_context}</Text>
                    </View>
                )}

                {/* Timeline */}
                <View style={styles.timeline}>
                    <View style={styles.timelineLine} />

                    {interactions.length === 0 ? (
                        <Text style={styles.emptyText}>No memories yet.</Text>
                    ) : (
                        interactions.map((item, index) => (
                            <View key={item.id} style={styles.timelineItem}>
                                <View style={styles.timelineDot} />
                                <View style={styles.memoryCard}>
                                    <Text style={styles.memoryDate}>
                                        {new Date(item.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                                    </Text>
                                    <Text style={styles.memoryText}>{item.snippet}</Text>

                                    {item.sentiment > 0.5 && (
                                        <View style={styles.positiveTag}>
                                            <Text style={styles.positiveTagText}>POSITIVE MEMORY</Text>
                                        </View>
                                    )}
                                </View>
                            </View>
                        ))
                    )}
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: theme.spacing.m,
        paddingTop: 20, // Handled by safe area view wrapper
        paddingBottom: theme.spacing.m,
        backgroundColor: '#fff',
        borderBottomWidth: 1,
        borderBottomColor: theme.colors.border,
    },
    backButton: {
        marginRight: theme.spacing.m,
    },
    headerTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: theme.colors.text.primary,
    },
    headerSubtitle: {
        fontSize: 14,
        color: theme.colors.text.secondary,
        textTransform: 'capitalize',
    },
    centerContent: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    notFoundText: {
        fontSize: 16,
        color: theme.colors.text.secondary,
    },
    scrollContent: {
        padding: theme.spacing.m,
    },
    contextCard: {
        backgroundColor: '#f8f9fa', // Light gray background like mockup
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.m,
        marginBottom: theme.spacing.l,
    },
    contextLabel: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#6b7280', // muted purple/blue from mockup? Or generic gray
        marginBottom: 4,
        textTransform: 'uppercase',
    },
    contextText: {
        fontSize: 14,
        color: theme.colors.text.primary,
        fontStyle: 'italic',
        lineHeight: 20,
    },
    timeline: {
        position: 'relative',
        paddingLeft: 10,
    },
    timelineLine: {
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        width: 2,
        backgroundColor: '#e5e7eb',
    },
    timelineItem: {
        flexDirection: 'row',
        marginBottom: theme.spacing.l,
        paddingLeft: 20, // Space for dot
    },
    timelineDot: {
        position: 'absolute',
        left: -4, // Center on line (line width 2, dot width 10 -> -4)
        top: 15,
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#34d399', // Green color from mockup
        borderWidth: 2,
        borderColor: '#fff',
    },
    memoryCard: {
        flex: 1,
        backgroundColor: '#fff',
        padding: theme.spacing.m,
        borderRadius: theme.borderRadius.m,
        borderWidth: 1,
        borderColor: '#e5e7eb',
    },
    memoryDate: {
        fontSize: 12,
        color: theme.colors.text.secondary,
        marginBottom: 6,
    },
    memoryText: {
        fontSize: 15,
        color: theme.colors.text.primary,
        lineHeight: 22,
    },
    emptyText: {
        fontSize: 14,
        color: theme.colors.text.secondary,
        fontStyle: 'italic',
        marginTop: 20,
    },
    positiveTag: {
        alignSelf: 'flex-end',
        backgroundColor: '#dcfce7',
        marginTop: 8,
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 4,
    },
    positiveTagText: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#166534',
    }
});
