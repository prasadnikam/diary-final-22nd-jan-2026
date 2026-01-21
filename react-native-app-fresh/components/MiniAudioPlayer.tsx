import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Audio } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../constants/theme';

interface MiniAudioPlayerProps {
    uri: string;
    duration?: number; // Duration in seconds
    name?: string;
}

export const MiniAudioPlayer: React.FC<MiniAudioPlayerProps> = ({ uri, duration = 0, name }) => {
    const [sound, setSound] = useState<Audio.Sound | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [position, setPosition] = useState(0);

    useEffect(() => {
        return () => {
            if (sound) {
                sound.unloadAsync();
            }
        };
    }, [sound]);

    async function handlePlayPause() {
        try {
            if (sound) {
                if (isPlaying) {
                    await sound.pauseAsync();
                    setIsPlaying(false);
                } else {
                    await sound.playAsync();
                    setIsPlaying(true);
                }
            } else {
                // Load sound
                setIsLoading(true);
                console.log("Loading Sound:", uri);
                const { sound: newSound } = await Audio.Sound.createAsync(
                    { uri },
                    { shouldPlay: true }
                );

                newSound.setOnPlaybackStatusUpdate((status) => {
                    if (status.isLoaded) {
                        setPosition(status.positionMillis / 1000);
                        if (status.didJustFinish) {
                            setIsPlaying(false);
                            setPosition(0);
                            newSound.setPositionAsync(0);
                        }
                    }
                });

                setSound(newSound);
                setIsPlaying(true);
                setIsLoading(false);
            }
        } catch (error) {
            console.error("Playback failed", error);
            setIsLoading(false);
        }
    }

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = Math.floor(seconds % 60);
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <View style={styles.container}>
            <TouchableOpacity
                style={styles.playButton}
                onPress={handlePlayPause}
                disabled={isLoading}
            >
                {isLoading ? (
                    <ActivityIndicator size="small" color="#fff" />
                ) : (
                    <Ionicons
                        name={isPlaying ? "pause" : "play"}
                        size={20}
                        color="#fff"
                    />
                )}
            </TouchableOpacity>

            <View style={styles.infoContainer}>
                <Text style={styles.filename} numberOfLines={1}>{name || 'Audio Recording'}</Text>
                <View style={styles.progressContainer}>
                    <Text style={styles.timeText}>
                        {isPlaying || position > 0 ? formatTime(position) : formatTime(duration)}
                    </Text>
                    {isPlaying && <Text style={styles.playingLabel}>Playing...</Text>}
                </View>
            </View>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F1F5F9', // Slate 100
        borderRadius: 12,
        padding: 12,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    playButton: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: theme.colors.primary || '#3B82F6',
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 12,
    },
    infoContainer: {
        flex: 1,
    },
    filename: {
        fontSize: 14,
        fontWeight: '600',
        color: '#334155',
        marginBottom: 2,
    },
    progressContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between'
    },
    timeText: {
        fontSize: 12,
        color: '#64748B',
        fontFamily: 'monospace'
    },
    playingLabel: {
        fontSize: 10,
        color: theme.colors.primary,
        fontWeight: 'bold',
        textTransform: 'uppercase'
    }
});
