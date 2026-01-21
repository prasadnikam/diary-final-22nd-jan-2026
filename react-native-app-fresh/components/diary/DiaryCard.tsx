import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { JournalEntry, Mood } from '../../types';
import { theme } from '../../constants/theme';

interface DiaryCardProps {
    entry: JournalEntry;
    onPress: (entry: JournalEntry) => void;
    onLongPress?: (entry: JournalEntry) => void;
}

export const DiaryCard: React.FC<DiaryCardProps> = ({ entry, onPress, onLongPress }) => {

    // Helper to format date like "Thu, Dec 11"
    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    };

    // Helper to format time like "23:15"
    const formatTime = (dateString: string) => {
        return new Date(dateString).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false });
    };

    // Helper for relative time "Yesterday" or "3d ago"
    const getRelativeTime = (dateString: string) => {
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

        if (diffInSeconds < 86400 && now.getDate() === date.getDate()) return 'Today';
        if (diffInSeconds < 172800 && now.getDate() - date.getDate() === 1) return 'Yesterday';
        if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;
        return '';
    };

    const relativeTime = getRelativeTime(entry.date);
    const separator = relativeTime ? ' • ' : '';

    // Emoji Logic based on Mood (or could be custom if stored)
    const getMoodEmoji = (mood: Mood) => {
        switch (mood) {
            case Mood.GREAT: return '🤩';
            case Mood.GOOD: return '🙂';
            case Mood.NEUTRAL: return '😐';
            case Mood.STRESSED: return '😫';
            case Mood.BAD: return '😢';
            default: return '😐';
        }
    };

    // Split content into Title and Body
    const cleanContent = entry.content.replace(/<[^>]*>?/gm, '').trim();
    const firstLineEnd = cleanContent.indexOf('\n');
    const title = firstLineEnd === -1 ? cleanContent : cleanContent.substring(0, firstLineEnd).trim();
    const body = firstLineEnd === -1 ? '' : cleanContent.substring(firstLineEnd).trim();

    return (
        <TouchableOpacity
            style={styles.card}
            onPress={() => onPress(entry)}
            onLongPress={() => onLongPress && onLongPress(entry)}
            activeOpacity={0.9}
        >
            <View style={styles.headerRow}>
                {/* Emoji Bubble */}
                <View style={styles.emojiBubble}>
                    <Text style={styles.emojiText}>{getMoodEmoji(entry.mood)}</Text>
                </View>

                {/* Date and Time - Vertical Stack */}
                <View style={styles.headerInfo}>
                    <Text style={styles.dateText}>{formatDate(entry.date)}</Text>
                    <Text style={styles.timeText}>
                        {formatTime(entry.date)} • <Text style={styles.relativeTime}>{relativeTime}</Text>
                    </Text>
                </View>
            </View>

            {/* Content */}
            <View style={styles.contentContainer}>
                <Text style={styles.titleText} numberOfLines={1}>{title || 'Untitled Entry'}</Text>
                {body ? (
                    <Text style={styles.bodyText} numberOfLines={3}>{body}</Text>
                ) : null}
            </View>

            {/* Attachments - Thumbnail or Nothing */}
            {entry.attachments && entry.attachments.length > 0 && entry.attachments.some(a => a.type === 'image') && (
                <View style={styles.attachmentsRow}>
                    {entry.attachments.find(a => a.type === 'image') && (
                        <Image
                            source={{ uri: entry.attachments.find(a => a.type === 'image')?.url }}
                            style={styles.thumbnailImage}
                            resizeMode="cover"
                        />
                    )}
                </View>
            )}

            {/* Tags */}
            <View style={styles.tagsRow}>
                {entry.tags && entry.tags.length > 0 ? (
                    entry.tags.map((tag, index) => (
                        <View key={index} style={styles.tagPill}>
                            <Text style={styles.tagText}>#{tag}</Text>
                        </View>
                    ))
                ) : (
                    <View style={styles.tagPill}>
                        <Text style={styles.tagText}>#initial</Text>
                    </View>
                )}
            </View>

        </TouchableOpacity>
    );
};

const styles = StyleSheet.create({
    card: {
        backgroundColor: '#fff',
        borderRadius: 24,
        padding: 20,
        marginBottom: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.03,
        shadowRadius: 8,
        elevation: 2,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    headerRow: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    emojiBubble: {
        width: 44,
        height: 44,
        borderRadius: 22,
        backgroundColor: '#FEF9C3', // Light yellow 100
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    emojiText: {
        fontSize: 22,
    },
    headerInfo: {
        justifyContent: 'center',
    },
    dateText: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0F172A', // Slate 900
        marginBottom: 2,
    },
    timeText: {
        fontSize: 14,
        color: '#64748B', // Slate 500
        fontWeight: '500',
    },
    relativeTime: {
        color: '#94A3B8', // Slate 400
    },
    contentContainer: {
        marginBottom: 16,
    },
    titleText: {
        fontSize: 18,
        fontWeight: '800',
        color: '#0F172A',
        marginBottom: 6,
        letterSpacing: -0.5,
    },
    bodyText: {
        fontSize: 16,
        lineHeight: 24,
        color: '#475569',
    },
    attachmentsRow: {
        marginBottom: 16,
    },
    mediaBox: {
        width: 64,
        height: 64,
        backgroundColor: '#F1F5F9', // Slate 100
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    tagsRow: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    tagPill: {
        backgroundColor: '#F1F5F9',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: 6,
    },
    tagText: {
        fontSize: 13,
        color: '#64748B',
        fontWeight: '600',
    },
    thumbnailImage: {
        width: 64,
        height: 64,
        borderRadius: 12,
        backgroundColor: '#F1F5F9', // Fallback
        borderWidth: 1,
        borderColor: '#E2E8F0',
    }
});
