import React, { useRef, useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    Dimensions,
    FlatList,
    TextInput,
    Alert,
    KeyboardAvoidingView,
    Platform,
    StatusBar,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { theme } from '../constants/theme';
import { Ionicons } from '@expo/vector-icons';
import { createDiaryEntry } from '../services/database';

const { width, height } = Dimensions.get('window');

const SLIDES = [
    {
        id: '1',
        title: 'Welcome to Diary AI',
        description: 'More than just a journal. This is a companion that will change your life by helping you understand yourself better every single day.',
        icon: 'book',
        color: '#7F5AF0'
    },
    {
        id: '2',
        title: 'Meet Socrates',
        description: 'You\'re not alone here. Socrates is your AI friend who reads your entries and comments on your feed, offering wisdom and a new perspective.',
        icon: 'chatbubbles',
        color: '#2CB67D'
    },
    {
        id: '3',
        title: 'Daily Growth Loop',
        description: 'Get personalized feedback about your day. Discover patterns in your mood, improve your relationships, and become the best version of yourself.',
        icon: 'trending-up',
        color: '#ff8906' // Orange/Gold
    },
    {
        id: '4',
        title: 'Start Your Journey',
        description: 'Let\'s begin right now. Write your first simple entry to set the intention for your new life.',
        icon: 'create',
        color: '#e53170', // Pink/Red
        isInputSlide: true
    }
];

export default function OnboardingScreen() {
    const { finishOnboarding, user } = useAuth();
    const [currentIndex, setCurrentIndex] = useState(0);
    const [firstEntry, setFirstEntry] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const flatListRef = useRef<FlatList>(null);

    const handleNext = () => {
        if (currentIndex < SLIDES.length - 1) {
            flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
        }
    };

    const handleSkip = () => {
        // Just take them to the last slide so they are encouraged to write.
        flatListRef.current?.scrollToIndex({ index: SLIDES.length - 1 });
    };

    const handleCreateFirstDiary = async () => {
        if (!firstEntry.trim()) {
            Alert.alert('Write something', 'Even a "Hello" starts a journey!');
            return;
        }

        setIsSubmitting(true);
        try {
            if (user?.id) {
                // Create a simple text-only entry
                await createDiaryEntry({
                    userId: user.id,
                    content: firstEntry,
                    mood: 'neutral', // default
                    date: new Date().toISOString(),
                    images: [],
                    audio: null,
                    location: null
                });
            }
            // Finish onboarding
            finishOnboarding();
        } catch (error) {
            console.error(error);
            Alert.alert('Error', 'Could not save your first entry. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const onViewableItemsChanged = useRef(({ viewableItems }: any) => {
        if (viewableItems.length > 0) {
            setCurrentIndex(viewableItems[0].index);
        }
    }).current;

    const renderItem = ({ item }: { item: typeof SLIDES[0] }) => (
        <View style={styles.slide}>
            <View style={[styles.imageContainer, { backgroundColor: item.color + '20' }]}>
                <Ionicons name={item.icon as any} size={100} color={item.color} />
            </View>
            <Text style={styles.title}>{item.title}</Text>
            <Text style={styles.description}>{item.description}</Text>

            {item.isInputSlide && (
                <View style={styles.inputContainer}>
                    <Text style={styles.inputLabel}>How are you feeling right now?</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="I'm feeling excited to start..."
                        placeholderTextColor="#999"
                        value={firstEntry}
                        onChangeText={setFirstEntry}
                        multiline
                        maxLength={200}
                    />
                </View>
            )}
        </View>
    );

    return (
        <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.container}
        >
            <StatusBar barStyle="dark-content" />

            <FlatList
                ref={flatListRef}
                data={SLIDES}
                renderItem={renderItem}
                horizontal
                pagingEnabled
                showsHorizontalScrollIndicator={false}
                bounces={false}
                keyExtractor={(item) => item.id}
                onViewableItemsChanged={onViewableItemsChanged}
                viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
                scrollEnabled={currentIndex !== SLIDES.length - 1}
            />

            <View style={styles.footer}>
                <View style={styles.pagination}>
                    {SLIDES.map((_, index) => (
                        <View
                            key={index}
                            style={[
                                styles.dot,
                                currentIndex === index && styles.activeDot,
                                { backgroundColor: currentIndex === index ? SLIDES[index].color : '#ddd' }
                            ]}
                        />
                    ))}
                </View>

                <View style={styles.buttonContainer}>
                    {currentIndex < SLIDES.length - 1 ? (
                        <>
                            <TouchableOpacity onPress={handleSkip}>
                                <Text style={styles.skipText}>Skip</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.nextButton, { backgroundColor: SLIDES[currentIndex].color }]}
                                onPress={handleNext}
                            >
                                <Text style={styles.nextText}>Next</Text>
                                <Ionicons name="arrow-forward" size={20} color="white" />
                            </TouchableOpacity>
                        </>
                    ) : (
                        <TouchableOpacity
                            style={[styles.getStartedButton, { opacity: firstEntry.trim() ? 1 : 0.7 }]}
                            onPress={handleCreateFirstDiary}
                            disabled={isSubmitting}
                        >
                            <Text style={styles.getStartedText}>
                                {isSubmitting ? 'Creating...' : 'Create Entry & Start'}
                            </Text>
                            {!isSubmitting && <Ionicons name="rocket-outline" size={20} color="white" style={{ marginLeft: 8 }} />}
                        </TouchableOpacity>
                    )}
                </View>
            </View>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: theme.colors.background,
    },
    slide: {
        width,
        alignItems: 'center',
        padding: theme.spacing.xl,
        justifyContent: 'center',
        paddingBottom: 120,
    },
    imageContainer: {
        width: 180,
        height: 180,
        borderRadius: 90,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 40,
    },
    title: {
        fontSize: 32,
        fontWeight: 'bold',
        color: theme.colors.text.primary,
        textAlign: 'center',
        marginBottom: theme.spacing.m,
    },
    description: {
        fontSize: 18,
        color: theme.colors.text.secondary,
        textAlign: 'center',
        lineHeight: 28,
        maxWidth: '90%',
    },
    footer: {
        position: 'absolute',
        bottom: 50,
        left: 0,
        right: 0,
        paddingHorizontal: theme.spacing.xl,
    },
    pagination: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginBottom: 40,
    },
    dot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        marginHorizontal: 6,
    },
    activeDot: {
        width: 24,
    },
    buttonContainer: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        height: 60,
    },
    skipText: {
        color: theme.colors.text.secondary,
        fontSize: 16,
        fontWeight: '600',
        padding: 10,
    },
    nextButton: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 14,
        borderRadius: 30,
        gap: 8,
        elevation: 4,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.2,
        shadowRadius: 4,
    },
    nextText: {
        color: 'white',
        fontSize: 16,
        fontWeight: 'bold',
    },
    getStartedButton: {
        backgroundColor: '#e53170',
        paddingVertical: 16,
        borderRadius: 30,
        alignItems: 'center',
        justifyContent: 'center',
        width: '100%',
        flexDirection: 'row',
        elevation: 4,
        shadowColor: '#e53170',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
    },
    getStartedText: {
        color: 'white',
        fontSize: 18,
        fontWeight: 'bold',
    },
    inputContainer: {
        width: '100%',
        marginTop: 40,
        backgroundColor: theme.colors.surface,
        borderRadius: 20,
        padding: theme.spacing.l,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 2,
    },
    inputLabel: {
        fontSize: 16,
        fontWeight: '600',
        color: theme.colors.text.primary,
        marginBottom: theme.spacing.m,
    },
    input: {
        height: 100,
        textAlignVertical: 'top',
        fontSize: 16,
        color: theme.colors.text.primary,
    }
});
