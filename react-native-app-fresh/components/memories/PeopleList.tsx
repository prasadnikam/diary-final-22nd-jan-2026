import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Search, Bell, Heart, Briefcase, User, Star } from 'lucide-react-native';
import { getThemeColors } from '../../utils/themeHelpers';

const { width } = Dimensions.get('window');

export default function PeopleList({ people }: { people: any[] }) {
    const navigation = useNavigation<any>();
    const [searchTerm, setSearchTerm] = useState('');

    const filtered = people.filter(p =>
        p.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const hasUnread = people.some(p => p.hasUnread);

    const getRelationshipIcon = (rel: string) => {
        switch (rel) {
            case 'Bestie': return <Heart size={12} color="#ec4899" fill="#ec4899" />;
            case 'Crush': return <Star size={12} color="#a855f7" fill="#a855f7" />;
            case 'Work': return <Briefcase size={12} color="#3b82f6" />;
            default: return <User size={12} color="#6b7280" />;
        }
    };

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <View>
                        <Text style={styles.headerTitle}>The Crew</Text>
                        <Text style={styles.headerSubtitle}>Who are you making memories with?</Text>
                    </View>
                    <View style={styles.bellButton}>
                        <Bell size={24} color="#4b5563" />
                    </View>
                </View>

                {/* Search */}
                <View style={[styles.searchContainer, { borderColor: '#fce7f3', backgroundColor: '#fff' }]}>
                    <Search size={20} color="#9ca3af" style={styles.searchIcon} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Find friends..."
                        placeholderTextColor="#9ca3af"
                        value={searchTerm}
                        onChangeText={setSearchTerm}
                    />
                </View>
            </View>

            {/* List */}
            <ScrollView style={styles.scrollView} contentContainerStyle={{ paddingBottom: 100, paddingHorizontal: 20 }}>
                {hasUnread && !searchTerm && (
                    <View style={styles.sectionLabel}>
                        <View style={styles.activeDot} />
                        <Text style={styles.sectionLabelText}>Recent Interactions</Text>
                    </View>
                )}

                <View style={styles.grid}>
                    {filtered.map((person) => {
                        const theme = getThemeColors(person.themeColor || 'pink');
                        const avatar = person.avatar || (person.name ? person.name[0].toUpperCase() : '?');
                        const vibeScore = person.vibeScore || 50;

                        return (
                            <TouchableOpacity
                                key={person.id}
                                style={[styles.card, { backgroundColor: theme.light, borderColor: theme.border }]}
                                onPress={() => navigation.navigate('PersonDetail', { entity: person })}
                                activeOpacity={0.9}
                            >
                                {person.hasUnread && (
                                    <View style={styles.unreadDotWrapper}>
                                        <View style={styles.unreadDot} />
                                    </View>
                                )}

                                <View style={styles.avatarContainer}>
                                    <Text style={styles.avatarText}>{avatar}</Text>
                                </View>

                                <Text style={styles.name}>{person.name}</Text>

                                <View style={styles.relBadge}>
                                    {getRelationshipIcon(person.relationship)}
                                    <Text style={styles.relText}>{person.relationship || 'Friend'}</Text>
                                </View>

                                {/* Vibe Meter */}
                                <View style={styles.vibeContainer}>
                                    <View style={styles.vibeHeader}>
                                        <Text style={styles.vibeLabel}>VIBE</Text>
                                        <Text style={styles.vibeLabel}>{vibeScore}%</Text>
                                    </View>
                                    <View style={styles.progressTrack}>
                                        <View
                                            style={[
                                                styles.progressBar,
                                                {
                                                    width: `${vibeScore}%`,
                                                    backgroundColor: vibeScore > 80 ? '#4ade80' : vibeScore > 50 ? '#facc15' : '#f87171'
                                                }
                                            ]}
                                        />
                                    </View>
                                </View>
                            </TouchableOpacity>
                        );
                    })}
                </View>

                {filtered.length === 0 && (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyText}>No one found.</Text>
                    </View>
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        paddingHorizontal: 24,
        paddingTop: 10,
        paddingBottom: 16,
        backgroundColor: 'rgba(255,255,255,0.9)',
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    headerTitle: {
        fontSize: 30,
        fontWeight: '800',
        color: '#111827',
        letterSpacing: -0.5,
    },
    headerSubtitle: {
        fontSize: 14,
        fontWeight: '500',
        color: '#9ca3af',
    },
    bellButton: {
        padding: 8,
        borderRadius: 20,
        backgroundColor: '#f9fafb',
        borderWidth: 1,
        borderColor: '#f3f4f6',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderRadius: 20,
        paddingHorizontal: 16,
        height: 56,
        // specifically for pink theme here as per design
    },
    searchIcon: {
        marginRight: 12,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        fontWeight: '500',
        color: '#111827',
    },
    scrollView: {
        flex: 1,
    },
    sectionLabel: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        paddingTop: 8,
    },
    activeDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#ec4899', // pink-500
        marginRight: 8,
    },
    sectionLabelText: {
        fontSize: 12,
        fontWeight: '700',
        textTransform: 'uppercase',
        color: '#9ca3af',
        letterSpacing: 1,
    },
    grid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        gap: 16, // Will need manual margin for gap in RN < 0.71 if rowGap not supported, but mostly is now
    },
    card: {
        width: (width - 40 - 16) / 2, // 2 columns
        padding: 16,
        borderRadius: 24,
        borderWidth: 1,
        alignItems: 'center',
    },
    unreadDotWrapper: {
        position: 'absolute',
        top: 12,
        right: 12,
        padding: 2,
    },
    unreadDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#ec4899',
        borderWidth: 2,
        borderColor: '#fff',
    },
    avatarContainer: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 12,
        borderWidth: 4,
        borderColor: '#fff',
        shadowColor: 'rgba(0,0,0,0.05)',
        shadowOpacity: 1,
        shadowOffset: { width: 0, height: 2 },
    },
    avatarText: {
        fontSize: 36,
    },
    name: {
        fontSize: 18,
        fontWeight: '700',
        color: '#111827',
        textAlign: 'center',
        marginBottom: 4,
        lineHeight: 22,
    },
    relBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: 'rgba(255,255,255,0.6)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 8,
        marginBottom: 12,
    },
    relText: {
        fontSize: 10,
        fontWeight: '700',
        color: '#6b7280',
        textTransform: 'uppercase',
        marginLeft: 4,
    },
    vibeContainer: {
        width: '100%',
        marginTop: 'auto',
    },
    vibeHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 4,
    },
    vibeLabel: {
        fontSize: 10,
        fontWeight: '700',
        color: '#9ca3af',
    },
    progressTrack: {
        height: 6,
        backgroundColor: 'rgba(0,0,0,0.05)',
        borderRadius: 3,
        overflow: 'hidden',
    },
    progressBar: {
        height: '100%',
        borderRadius: 3,
    },
    emptyState: {
        alignItems: 'center',
        paddingVertical: 80,
    },
    emptyText: {
        color: '#9ca3af',
        fontWeight: '500',
    },
});
