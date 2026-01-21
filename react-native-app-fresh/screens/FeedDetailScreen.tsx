import React, { useState, useEffect, useCallback } from 'react';
import {
    StyleSheet,
    View,
    Text,
    Image,
    ScrollView,
    TouchableOpacity,
    Dimensions,
    TextInput,
    KeyboardAvoidingView,
    Platform,
    ActivityIndicator,
    Keyboard
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { FeedPost, FeedComment } from '../types';
import { theme } from '../constants/theme';
import { MiniAudioPlayer } from '../components/MiniAudioPlayer';
import { getCommentsForFeed, postComment, generateAIComments } from '../services/commentService';
import { getFeedItems, getFriends } from '../services/database';
import { FriendProfile } from '../types';
import { useAuth } from '../contexts/AuthContext';

const { width } = Dimensions.get('window');

const CommentItem = ({ comment, onReply }: { comment: FeedComment, onReply: (author: string) => void }) => {
    return (
        <View style={styles.commentItem}>
            <Image
                source={{ uri: comment.user?.avatar || 'https://ui-avatars.com/api/?name=?' }}
                style={styles.commentAvatar}
            />
            <View style={{ flex: 1 }}>
                <View style={styles.commentContent}>
                    <View style={styles.commentHeader}>
                        <Text style={styles.commentAuthor}>{comment.user?.name || 'Unknown'}</Text>
                        <Text style={styles.commentTime}>
                            {new Date(comment.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </Text>
                    </View>
                    <Text style={styles.commentText}>{comment.content}</Text>
                </View>
                <TouchableOpacity
                    style={{ marginTop: 4, marginLeft: 4 }}
                    onPress={() => onReply(comment.user?.name || 'User')}
                >
                    <Text style={{ fontSize: 12, fontWeight: '600', color: '#64748B' }}>Reply</Text>
                </TouchableOpacity>
            </View>
        </View>
    );
};

export default function FeedDetailScreen() {
    const insets = useSafeAreaInsets();
    const navigation = useNavigation();
    const { user: currentUser } = useAuth();
    const route = useRoute();
    const params = route.params as any;

    const [feed, setFeed] = useState<FeedPost | null>(params.feed || null);
    const [comments, setComments] = useState<FeedComment[]>([]);
    const [replyText, setReplyText] = useState('');
    const [loadingComments, setLoadingComments] = useState(false);
    const [sending, setSending] = useState(false);
    const [sparking, setSparking] = useState(false);
    const inputRef = React.useRef<TextInput>(null);

    // Spark Modal State
    const [sparkModalVisible, setSparkModalVisible] = useState(false);
    const [availableFriends, setAvailableFriends] = useState<FriendProfile[]>([]);
    const [selectedFriendIds, setSelectedFriendIds] = useState<string[]>([]);

    // Initial Fetch if ID provided but no object
    useEffect(() => {
        if (!feed && params.feedId && currentUser) {
            getFeedItems(currentUser.id).then(items => {
                const found = items.find(i => i.id === params.feedId);
                if (found) setFeed(found);
            });
        }
    }, [params.feedId, currentUser]);

    // Fallback user
    const user = feed?.user || {
        name: 'My Diary',
        handle: '@mydiary',
        avatar: 'https://api.dicebear.com/9.x/avataaars/png?seed=Felix'
    };

    useFocusEffect(
        useCallback(() => {
            if (feed?.id && currentUser) {
                loadComments();
            }
        }, [feed?.id, currentUser])
    );

    const loadComments = async () => {
        if (!feed?.id || !currentUser) return;
        setLoadingComments(true);
        const data = await getCommentsForFeed(currentUser.id, feed.id);
        setComments(data);
        setLoadingComments(false);
    };

    const handleSendComment = async () => {
        if (!feed?.id || !replyText.trim() || !currentUser) return;
        setSending(true);
        const newComment = await postComment(feed.id, replyText, currentUser.id, true);
        if (newComment) {
            setReplyText('');
            loadComments();
            Keyboard.dismiss();
        }
        setSending(false);
    };

    const handleReply = (authorName: string) => {
        setReplyText(`@${authorName} `);
        inputRef.current?.focus();
    };

    const handleSparkClick = async () => {
        if (!currentUser) return;
        const friends = await getFriends(currentUser.id);
        setAvailableFriends(friends);
        setSelectedFriendIds([]); // Reset selection or keep? Let's reset.
        setSparkModalVisible(true);
    };

    const confirmSpark = async () => {
        setSparkModalVisible(false);
        if (!feed?.id || !currentUser) return;

        setSparking(true);
        // If no specific selection, pass undefined to let AI pick randomly
        const targets = selectedFriendIds.length > 0 ? selectedFriendIds : undefined;

        await generateAIComments(currentUser.id, feed.id, feed.caption, targets);
        setSparking(false);
        loadComments();
    };

    const toggleFriendSelection = (id: string) => {
        if (selectedFriendIds.includes(id)) {
            setSelectedFriendIds(prev => prev.filter(fid => fid !== id));
        } else {
            setSelectedFriendIds(prev => [...prev, id]);
        }
    };

    if (!feed) {
        return (
            <View style={[styles.container, { paddingTop: insets.top, justifyContent: 'center', alignItems: 'center' }]}>
                <ActivityIndicator size="large" color={theme.colors.primary} />
            </View>
        );
    }

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ flex: 1 }}
        >
            <View style={[styles.container, { paddingTop: insets.top }]}>
                {/* Header */}
                <View style={styles.header}>
                    <View style={styles.headerTitleContainer} pointerEvents="none">
                        <Text style={styles.headerTitle}>Post</Text>
                    </View>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <Ionicons name="arrow-back" size={24} color="#0F172A" />
                    </TouchableOpacity>
                    <View style={styles.headerRightSpacer} />
                </View>

                <ScrollView contentContainerStyle={styles.content}>
                    {/* User Info */}
                    <View style={styles.userInfo}>
                        <Image source={{ uri: user.avatar }} style={styles.avatar} />
                        <View>
                            <Text style={styles.userName}>{user.name} <Text style={styles.verifiedBadge}>PRO</Text></Text>
                            <Text style={styles.userHandle}>{user.handle} · {new Date(feed.timestamp).toLocaleDateString()}</Text>
                        </View>
                        <TouchableOpacity style={styles.menuButton}>
                            <Ionicons name="ellipsis-horizontal" size={20} color="#94A3B8" />
                        </TouchableOpacity>
                    </View>

                    {/* Content */}
                    <View style={styles.postContent}>
                        <Text style={styles.title}>{feed.moodTag} Vibes 🌮</Text>
                        <Text style={styles.bodyText}>{feed.caption}</Text>
                    </View>

                    {/* Media */}
                    {feed.images && feed.images.length > 0 && (
                        <View style={styles.mediaContainer}>
                            <Image source={{ uri: feed.images[0].uri }} style={styles.postImage} resizeMode="cover" />
                            {feed.images.length > 1 && (
                                <View style={styles.imageCountBadge}>
                                    <Text style={styles.imageCountText}>+{feed.images.length - 1}</Text>
                                </View>
                            )}
                        </View>
                    )}

                    {/* Hashtag */}
                    {feed.moodTag && (
                        <Text style={styles.hashtag}>#{feed.moodTag.toLowerCase()}</Text>
                    )}

                    {/* Audio Player */}
                    {feed.audio && (
                        <View style={styles.audioContainer}>
                            <MiniAudioPlayer
                                uri={feed.audio.uri}
                                duration={feed.audio.duration}
                                name="Voice Note"
                            />
                        </View>
                    )}

                    {/* Interaction Bar */}
                    <View style={styles.interactionBar}>
                        <View style={styles.statGroup}>
                            <Text style={styles.statValue}>{feed.likes}</Text>
                            <Text style={styles.statLabel}>Likes</Text>
                        </View>
                        <View style={styles.separator} />
                        <View style={styles.statGroup}>
                            <Text style={styles.statValue}>{comments.length}</Text>
                            <Text style={styles.statLabel}>Comments</Text>
                        </View>
                    </View>

                    {/* Actions */}
                    <View style={styles.actionRow}>
                        {/* <TouchableOpacity style={styles.actionButton}>
                            <Ionicons name="chatbubble-outline" size={22} color="#64748B" />
                        </TouchableOpacity> */ }
                        <TouchableOpacity style={styles.actionButton}>
                            <MaterialCommunityIcons name="repeat" size={24} color="#64748B" />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.actionButton}>
                            <Ionicons name={feed.isLiked ? "heart" : "heart-outline"} size={22} color={feed.isLiked ? "#EF4444" : "#64748B"} />
                        </TouchableOpacity>
                        <TouchableOpacity style={styles.actionButton}>
                            <Ionicons name="share-outline" size={22} color="#64748B" />
                        </TouchableOpacity>
                    </View>

                    {/* Comments Section */}
                    <View style={styles.commentsSection}>
                        <View style={styles.commentsHeader}>
                            <Text style={styles.commentsTitle}>Comments ({comments.length})</Text>
                            <TouchableOpacity onPress={handleSparkClick} disabled={sparking}>
                                {sparking ? (
                                    <ActivityIndicator size="small" color={theme.colors.primary} />
                                ) : (
                                    <View style={styles.sparkButton}>
                                        <Ionicons name="flash" size={14} color="#fff" />
                                        <Text style={styles.sparkButtonText}>Spark Discussion</Text>
                                    </View>
                                )}
                            </TouchableOpacity>
                        </View>

                        {loadingComments ? (
                            <ActivityIndicator style={{ marginTop: 20 }} color={theme.colors.primary} />
                        ) : comments.length === 0 ? (
                            <Text style={styles.emptyComments}>No comments yet. Be the first!</Text>
                        ) : (
                            comments.map(c => <CommentItem key={c.id} comment={c} onReply={handleReply} />)
                        )}
                    </View>

                    <View style={{ height: 80 }} />
                </ScrollView>

                <View style={styles.inputBar}>
                    <TextInput
                        ref={inputRef}
                        style={styles.input}
                        placeholder="Add a comment..."
                        value={replyText}
                        onChangeText={setReplyText}
                        multiline
                    />
                    <TouchableOpacity
                        style={[styles.sendButton, !replyText.trim() && styles.sendButtonDisabled]}
                        onPress={handleSendComment}
                        disabled={!replyText.trim() || sending}
                    >
                        {sending ? <ActivityIndicator size="small" color="#fff" /> : <Ionicons name="send" size={20} color="#fff" />}
                    </TouchableOpacity>
                </View>
            </View>

            {/* Friend Selection Modal */}
            {sparkModalVisible && (
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Who should chime in?</Text>
                        <Text style={styles.modalSubtitle}>Select friends to react to this post.</Text>

                        <ScrollView style={styles.friendList} contentContainerStyle={{ paddingBottom: 20 }}>
                            {availableFriends.length === 0 ? (
                                <Text style={styles.emptyText}>No friends context found yet.</Text>
                            ) : availableFriends.map(friend => (
                                <TouchableOpacity
                                    key={friend.id}
                                    style={[
                                        styles.friendItem,
                                        selectedFriendIds.includes(friend.id) && styles.friendItemSelected
                                    ]}
                                    onPress={() => toggleFriendSelection(friend.id)}
                                >
                                    <View style={styles.friendAvatar}>
                                        <Text style={{ fontSize: 20 }}>{friend.emoji || '👤'}</Text>
                                    </View>
                                    <View style={{ flex: 1 }}>
                                        <Text style={styles.friendName}>{friend.name}</Text>
                                        <Text style={styles.friendContext} numberOfLines={1}>{friend.context || friend.bio || 'No context'}</Text>
                                    </View>
                                    <Ionicons
                                        name={selectedFriendIds.includes(friend.id) ? "checkbox" : "square-outline"}
                                        size={24}
                                        color={selectedFriendIds.includes(friend.id) ? theme.colors.primary : "#CBD5E1"}
                                    />
                                </TouchableOpacity>
                            ))}
                        </ScrollView>

                        <View style={styles.modalActions}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.modalButtonCancel]}
                                onPress={() => setSparkModalVisible(false)}
                            >
                                <Text style={styles.modalButtonTextCancel}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.modalButtonConfirm]}
                                onPress={confirmSpark}
                            >
                                <Ionicons name="flash" size={16} color="#fff" style={{ marginRight: 8 }} />
                                <Text style={styles.modalButtonTextConfirm}>
                                    {selectedFriendIds.length > 0 ? `Spark (${selectedFriendIds.length})` : 'Surprise Me'}
                                </Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            )}
        </KeyboardAvoidingView>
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
    },
    backButton: {
        padding: 4,
    },
    headerTitleContainer: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: '600',
        color: '#0F172A',
    },
    headerRightSpacer: {
        width: 32,
    },
    content: {
        padding: 20,
    },
    userInfo: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
    },
    avatar: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#F1F5F9',
        marginRight: 12,
    },
    userName: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0F172A',
        flexDirection: 'row',
        alignItems: 'center',
    },
    verifiedBadge: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#3B82F6',
        backgroundColor: '#EFF6FF',
        paddingHorizontal: 4,
        paddingVertical: 2,
        borderRadius: 4,
        overflow: 'hidden',
        marginLeft: 4,
    },
    userHandle: {
        fontSize: 14,
        color: '#64748B',
        marginTop: 2,
    },
    menuButton: {
        marginLeft: 'auto',
    },
    postContent: {
        marginBottom: 16,
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0F172A',
        marginBottom: 8,
    },
    bodyText: {
        fontSize: 16,
        lineHeight: 24,
        color: '#334155',
    },
    mediaContainer: {
        width: '100%',
        height: 250,
        borderRadius: 16,
        overflow: 'hidden',
        backgroundColor: '#F8FAFC',
        marginBottom: 16,
        borderWidth: 1,
        borderColor: '#F1F5F9',
    },
    postImage: {
        width: '100%',
        height: '100%',
    },
    imageCountBadge: {
        position: 'absolute',
        bottom: 12,
        right: 12,
        backgroundColor: 'rgba(0,0,0,0.6)',
        paddingHorizontal: 8,
        paddingVertical: 4,
        borderRadius: 12,
    },
    imageCountText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
    },
    hashtag: {
        color: '#3B82F6',
        fontSize: 15,
        fontWeight: '500',
        marginBottom: 16,
    },
    audioContainer: {
        marginBottom: 16,
        backgroundColor: '#F8FAFC',
        borderRadius: 16,
        padding: 12,
    },
    interactionBar: {
        flexDirection: 'row',
        paddingVertical: 12,
        borderTopWidth: 1,
        borderBottomWidth: 1,
        borderColor: '#F1F5F9',
        marginBottom: 12,
    },
    statGroup: {
        marginRight: 20,
        flexDirection: 'row',
        alignItems: 'center',
    },
    statValue: {
        fontWeight: '700',
        color: '#0F172A',
        marginRight: 4,
    },
    statLabel: {
        color: '#64748B',
    },
    separator: {
        width: 1,
        height: '100%',
        backgroundColor: '#F1F5F9',
        marginRight: 20,
    },
    actionRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 20,
        marginBottom: 24,
    },
    actionButton: {
        padding: 8,
    },
    // Comment Styles
    commentsSection: {
        marginTop: 10,
    },
    commentsHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 16,
    },
    commentsTitle: {
        fontSize: 16,
        fontWeight: '700',
        color: '#0F172A',
    },
    sparkButton: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: theme.colors.secondary,
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 16,
    },
    sparkButtonText: {
        color: '#fff',
        fontSize: 12,
        fontWeight: '600',
        marginLeft: 4,
    },
    emptyComments: {
        textAlign: 'center',
        color: '#94A3B8',
        marginVertical: 20,
    },
    commentItem: {
        flexDirection: 'row',
        marginBottom: 16,
    },
    commentAvatar: {
        width: 36,
        height: 36,
        borderRadius: 18,
        marginRight: 10,
        backgroundColor: '#F1F5F9',
    },
    commentContent: {
        flex: 1,
        backgroundColor: '#F8FAFC',
        padding: 12,
        borderRadius: 12,
        borderTopLeftRadius: 4,
    },
    commentHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 4,
    },
    commentAuthor: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0F172A',
    },
    commentTime: {
        fontSize: 10,
        color: '#94A3B8',
    },
    commentText: {
        fontSize: 14,
        color: '#334155',
        lineHeight: 20,
    },
    // Input Bar
    inputBar: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 10,
        borderTopWidth: 1,
        borderTopColor: '#F1F5F9',
        backgroundColor: '#fff',
    },
    input: {
        flex: 1,
        backgroundColor: '#F8FAFC',
        borderRadius: 20,
        paddingHorizontal: 16,
        paddingVertical: 8,
        fontSize: 15,
        maxHeight: 100,
        marginRight: 10,
    },
    sendButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: theme.colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
    },
    sendButtonDisabled: {
        backgroundColor: '#CBD5E1',
    },
    // Modal Styles
    modalOverlay: {
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
        padding: 20,
    },
    modalContent: {
        backgroundColor: '#fff',
        borderRadius: 24,
        width: '100%',
        maxHeight: '70%',
        padding: 24,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 20,
        elevation: 10,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: '800',
        color: '#0F172A',
        marginBottom: 8,
    },
    modalSubtitle: {
        fontSize: 14,
        color: '#64748B',
        marginBottom: 20,
    },
    friendList: {
        marginBottom: 20,
    },
    friendItem: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 12,
        borderRadius: 16,
        backgroundColor: '#F8FAFC',
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    friendItemSelected: {
        backgroundColor: '#EFF6FF',
        borderColor: '#BFDBFE',
    },
    friendAvatar: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    friendName: {
        fontSize: 14,
        fontWeight: '700',
        color: '#0F172A',
    },
    friendContext: {
        fontSize: 12,
        color: '#64748B',
        marginTop: 2,
    },
    modalActions: {
        flexDirection: 'row',
        gap: 12,
    },
    modalButton: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 16,
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'row',
    },
    modalButtonCancel: {
        backgroundColor: '#F1F5F9',
    },
    modalButtonConfirm: {
        backgroundColor: theme.colors.primary,
    },
    modalButtonTextCancel: {
        fontWeight: '700',
        color: '#64748B',
    },
    modalButtonTextConfirm: {
        fontWeight: '700',
        color: '#fff',
    },
    emptyText: {
        textAlign: 'center',
        color: '#94A3B8',
        marginTop: 20,
    }
});
