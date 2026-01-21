import React, { useState, useEffect } from 'react';
import { View, Text, Modal, TouchableOpacity, StyleSheet, Alert, ActivityIndicator, Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Audio } from 'expo-av';
import * as FileSystem from 'expo-file-system/legacy';
import { Mic, Square, X, Play, Pause, Check, RotateCcw, FileAudio } from 'lucide-react-native';
import api from '../services/api';
import { transcribeAudio } from '../services/geminiService';

interface NativeAudioRecorderProps {
    visible: boolean;
    onClose: () => void;
    onTranscriptionComplete: (text: string) => void;
    onAudioSaved: (audioData: { url: string; name: string; duration: number }) => void;
}

const SPEECH_RECORDING_OPTIONS: Audio.RecordingOptions = {
    android: {
        extension: '.m4a',
        outputFormat: Audio.AndroidOutputFormat.MPEG_4,
        audioEncoder: Audio.AndroidAudioEncoder.AAC,
        sampleRate: 16000,
        numberOfChannels: 1,
        bitRate: 64000,
    },
    ios: {
        extension: '.m4a',
        audioQuality: Audio.IOSAudioQuality.HIGH,
        sampleRate: 16000,
        numberOfChannels: 1,
        bitRate: 64000,
        linearPCMBitDepth: 16,
        linearPCMIsBigEndian: false,
        linearPCMIsFloat: false,
    },
    web: {
        mimeType: 'audio/mp4',
        bitsPerSecond: 64000,
    },
};

export const NativeAudioRecorder: React.FC<NativeAudioRecorderProps> = ({ visible, onClose, onTranscriptionComplete, onAudioSaved }) => {
    const [debugBase64, setDebugBase64] = useState<string | null>(null);
    const [showDebugModal, setShowDebugModal] = useState(false);

    // Core Recorder State
    const [recording, setRecording] = useState<Audio.Recording | null>(null);
    const [isRecording, setIsRecording] = useState(false);
    const [sound, setSound] = useState<Audio.Sound | null>(null);
    const [isPlaying, setIsPlaying] = useState(false);
    const [audioUri, setAudioUri] = useState<string | null>(null);
    const [duration, setDuration] = useState(0);
    const [isTranscribing, setIsTranscribing] = useState(false);

    useEffect(() => {
        let interval: NodeJS.Timeout;
        if (isRecording) {
            interval = setInterval(() => {
                setDuration(prev => prev + 1);
            }, 1000) as unknown as NodeJS.Timeout;
        }
        return () => clearInterval(interval);
    }, [isRecording]);

    useEffect(() => {
        return () => {
            if (recording) {
                recording.stopAndUnloadAsync();
            }
            if (sound) {
                sound.unloadAsync();
            }
        };
    }, []);

    async function startRecording() {
        try {
            setDebugBase64(null); // Clear previous debug data
            const perm = await Audio.requestPermissionsAsync();
            if (perm.status !== 'granted') {
                Alert.alert('Permission needed', 'Please grant microphone permission to record audio.');
                return;
            }

            await Audio.setAudioModeAsync({
                allowsRecordingIOS: true,
                playsInSilentModeIOS: true,
            });

            const { recording } = await Audio.Recording.createAsync(
                SPEECH_RECORDING_OPTIONS
            );
            setRecording(recording);
            setIsRecording(true);
            setDuration(0);
            setAudioUri(null);
            setSound(null);
        } catch (err) {
            console.error('Failed to start recording', err);
            Alert.alert('Error', 'Failed to start recording');
        }
    }

    async function stopRecording() {
        if (!recording) return;
        setIsRecording(false);
        await recording.stopAndUnloadAsync();
        const uri = recording.getURI();
        setAudioUri(uri);
        setRecording(null);

        // DEBUG: Copy to fixed path for extraction
        if (uri) {
            try {
                const debugPath = FileSystem.cacheDirectory + 'debug_audio.m4a';
                await FileSystem.copyAsync({ from: uri, to: debugPath });
                console.log("DEBUG_FILE_SAVED_AT:", debugPath);
            } catch (e) {
                console.error("Failed to save debug copy", e);
            }
        }
    }

    async function playSound() {
        if (!audioUri) return;
        try {
            const { sound } = await Audio.Sound.createAsync({ uri: audioUri });
            setSound(sound);
            setIsPlaying(true);
            await sound.playAsync();
            sound.setOnPlaybackStatusUpdate((status) => {
                if (status.isLoaded && status.didJustFinish) {
                    setIsPlaying(false);
                }
            });
        } catch (error) {
            console.error("Playback error", error);
        }
    }

    async function stopSound() {
        if (sound) {
            await sound.stopAsync();
            setIsPlaying(false);
        }
    }

    async function handleSaveAndTranscribe() {
        if (!audioUri) return;
        setIsTranscribing(true);

        // 1. Save locally immediately
        try {
            onAudioSaved({
                url: audioUri, // Keep local URI for playback
                name: `Recording ${new Date().toLocaleTimeString()}`,
                duration: duration
            });
        } catch (saveError) {
            console.error("Failed to save audio info", saveError);
            Alert.alert("Error", "Failed to save recording.");
            setIsTranscribing(false);
            return;
        }

        // 2. Transcribe using Gemini Directly
        try {
            // Check API Key first
            const apiKey = await AsyncStorage.getItem('GEMINI_API_KEY');
            if (!apiKey) {
                Alert.alert("Configuration Error", "Gemini API Key is missing. Please go to Settings and save your API Key.");
                setIsTranscribing(false);
                return;
            }

            let base64Data = '';

            if (Platform.OS === 'web') {
                console.log("Web Environment: Fetching blob from URI:", audioUri);
                const response = await fetch(audioUri);
                const blob = await response.blob();
                base64Data = await new Promise<string>((resolve) => {
                    const reader = new FileReader();
                    reader.onloadend = () => {
                        // reader.result is "data:audio/mp4;base64,....."
                        const base64 = reader.result?.toString().split(',')[1] || '';
                        resolve(base64);
                    };
                    reader.readAsDataURL(blob);
                });
            } else {
                // Mobile Environment
                console.log("Mobile Environment: Reading audio file from:", audioUri);
                const fileInfo = await FileSystem.getInfoAsync(audioUri);
                if (!fileInfo.exists) {
                    throw new Error("Audio file not found at path: " + audioUri);
                }

                base64Data = await FileSystem.readAsStringAsync(audioUri, {
                    encoding: 'base64',
                });
            }

            setDebugBase64(base64Data); // Capture for debug UI

            console.log("DEBUG_AUDIO_INFO: URI:", audioUri);
            console.log("DEBUG_AUDIO_BASE64_LENGTH:", base64Data.length);

            // Use 'audio/m4a' for Android/iOS (since we record in m4a)
            // Web uses 'audio/mp4' or 'audio/webm' depending on browser
            const mimeType = Platform.OS === 'web' ? 'audio/mp4' : 'audio/m4a';

            const text = await transcribeAudio(base64Data, mimeType);

            if (text) {
                onTranscriptionComplete(text);
                onCloseModal();
            } else {
                Alert.alert("Transcription Empty", "Gemini returned no text.");
            }

        } catch (error: any) {
            console.error("Transcription FULL ERROR:", error);
            const errorMessage = error.message || 'Unknown error occurred';
            Alert.alert(
                "Transcription Failed",
                `Audio saved. Error: ${errorMessage}\n\nCheck your API Key in Settings.`
            );
        } finally {
            setIsTranscribing(false);
        }
    }

    const onCloseModal = () => {
        // Cleanup
        if (isRecording) stopRecording();
        if (isPlaying) stopSound();
        setAudioUri(null);
        setDuration(0);
        setDebugBase64(null);
        onClose();
    };

    const formatTime = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <Modal visible={visible} animationType="slide" transparent>
            <View style={styles.container}>
                <View style={styles.modalContent}>
                    <View style={styles.header}>
                        <View style={styles.headerTitle}>
                            <Mic size={24} color="#7c3aed" />
                            <Text style={styles.title}>Record Audio</Text>
                        </View>
                        <TouchableOpacity onPress={onCloseModal} disabled={isRecording}>
                            <X size={24} color="#94a3b8" />
                        </TouchableOpacity>
                    </View>

                    <View style={styles.recordArea}>
                        {isRecording ? (
                            <View style={styles.activeRecording}>
                                <View style={styles.pulseDisk}>
                                    <Mic size={32} color="#fff" />
                                </View>
                                <Text style={styles.timerLarge}>{formatTime(duration)}</Text>
                                <Text style={styles.recordingText}>Recording...</Text>
                            </View>
                        ) : audioUri ? (
                            <View style={styles.playbackArea}>
                                <View style={styles.audioFileIcon}>
                                    <FileAudio size={24} color="#7c3aed" />
                                </View>
                                <View style={styles.playbackInfo}>
                                    <Text style={styles.playbackDuration}>{formatTime(duration)}</Text>
                                    <Text style={styles.playbackLabel}>Audio Recorded</Text>

                                    {debugBase64 && (
                                        <TouchableOpacity
                                            onPress={() => setShowDebugModal(true)}
                                            style={{
                                                marginTop: 10,
                                                backgroundColor: '#fef2f2',
                                                padding: 8,
                                                borderRadius: 8,
                                                borderWidth: 1,
                                                borderColor: '#ef4444',
                                                alignItems: 'center'
                                            }}
                                        >
                                            <Text style={{ color: '#ef4444', fontSize: 14, fontWeight: 'bold' }}>
                                                📄 CLICK HERE TO COPY DEBUG DATA
                                            </Text>
                                        </TouchableOpacity>
                                    )}
                                </View>
                                <TouchableOpacity
                                    onPress={isPlaying ? stopSound : playSound}
                                    style={styles.playButtonMini}
                                >
                                    {isPlaying ? <Pause size={20} color="#7c3aed" /> : <Play size={20} color="#7c3aed" />}
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <View style={styles.idleState}>
                                <View style={styles.idleIcon}>
                                    <Mic size={40} color="#d8b4fe" />
                                </View>
                                <Text style={styles.idleText}>Tap start to begin</Text>
                            </View>
                        )}
                    </View>

                    <View style={styles.footer}>
                        {!isRecording && !audioUri && (
                            <TouchableOpacity style={styles.startBtn} onPress={startRecording}>
                                <View style={styles.redDot} />
                                <Text style={styles.startBtnText}>Start Recording</Text>
                            </TouchableOpacity>
                        )}

                        {isRecording && (
                            <TouchableOpacity style={styles.stopBtn} onPress={stopRecording}>
                                <Square size={20} color="#ef4444" fill="#ef4444" />
                                <Text style={styles.stopBtnText}>Stop Recording</Text>
                            </TouchableOpacity>
                        )}

                        {audioUri && !isRecording && (
                            <View style={styles.actionRow}>
                                <TouchableOpacity
                                    style={styles.retakeBtn}
                                    onPress={() => { setAudioUri(null); setDuration(0); }}
                                    disabled={isTranscribing}
                                >
                                    <RotateCcw size={20} color="#64748b" />
                                    <Text style={styles.retakeText}>Retake</Text>
                                </TouchableOpacity>

                                <TouchableOpacity
                                    style={styles.saveBtn}
                                    onPress={handleSaveAndTranscribe}
                                    disabled={isTranscribing}
                                >
                                    {isTranscribing ? (
                                        <ActivityIndicator color="#fff" size="small" />
                                    ) : (
                                        <>
                                            <Check size={20} color="#fff" />
                                            <Text style={styles.saveText}>Save & Transcribe</Text>
                                        </>
                                    )}
                                </TouchableOpacity>
                            </View>
                        )}
                    </View>
                </View>
            </View>

            {/* DEBUG DATA MODAL */}
            <Modal visible={showDebugModal} animationType="slide" transparent>
                <View style={[styles.container, { backgroundColor: 'rgba(0,0,0,0.8)' }]}>
                    <View style={[styles.modalContent, { height: '80%' }]}>
                        <View style={styles.header}>
                            <Text style={styles.title}>Debug Audio Data</Text>
                            <TouchableOpacity onPress={() => setShowDebugModal(false)}>
                                <X size={24} color="#94a3b8" />
                            </TouchableOpacity>
                        </View>
                        <Text style={{ marginBottom: 10, color: '#666' }}>Long press the text below to Select All and Copy.</Text>
                        <View style={{ flex: 1, backgroundColor: '#f5f5f5', padding: 10, borderRadius: 8 }}>
                            <Text selectable style={{ fontFamily: 'monospace', fontSize: 10 }}>
                                {debugBase64}
                            </Text>
                        </View>
                    </View>
                </View>
            </Modal>
        </Modal>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        padding: 20
    },
    modalContent: {
        backgroundColor: 'white',
        borderRadius: 24,
        padding: 24,
        alignItems: 'stretch'
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 30
    },
    headerTitle: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 10
    },
    title: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#1e293b'
    },
    recordArea: {
        alignItems: 'center',
        justifyContent: 'center',
        height: 200,
        marginBottom: 20
    },
    idleState: {
        alignItems: 'center'
    },
    idleIcon: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#f3e8ff',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16
    },
    idleText: {
        color: '#64748b',
        fontSize: 16
    },
    activeRecording: {
        alignItems: 'center'
    },
    pulseDisk: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#ef4444',
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 16,
        shadowColor: '#ef4444',
        shadowOffset: { width: 0, height: 0 },
        shadowOpacity: 0.5,
        shadowRadius: 10,
        elevation: 10
    },
    timerLarge: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#1e293b',
        fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace'
    },
    recordingText: {
        color: '#ef4444',
        fontSize: 14,
        marginTop: 8
    },
    playbackArea: {
        width: '100%',
        backgroundColor: '#f8fafc',
        borderRadius: 16,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        borderWidth: 1,
        borderColor: '#e2e8f0'
    },
    audioFileIcon: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#f3e8ff',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16
    },
    playbackInfo: {
        flex: 1
    },
    playbackDuration: {
        fontSize: 16,
        fontWeight: 'bold',
        color: '#1e293b'
    },
    playbackLabel: {
        fontSize: 12,
        color: '#94a3b8'
    },
    playButtonMini: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: '#e2e8f0',
        elevation: 2
    },
    footer: {},
    startBtn: {
        backgroundColor: '#1e293b',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 16
    },
    startBtnText: {
        color: 'white',
        fontWeight: 'bold',
        fontSize: 16
    },
    redDot: {
        width: 12,
        height: 12,
        borderRadius: 6,
        backgroundColor: '#ef4444',
        marginRight: 8
    },
    stopBtn: {
        backgroundColor: '#fff',
        borderWidth: 2,
        borderColor: '#ef4444',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 16
    },
    stopBtnText: {
        color: '#ef4444',
        fontWeight: 'bold',
        fontSize: 16,
        marginLeft: 8
    },
    actionRow: {
        flexDirection: 'row',
        gap: 12
    },
    retakeBtn: {
        flex: 1,
        backgroundColor: '#f1f5f9',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 16,
        gap: 8
    },
    retakeText: {
        color: '#64748b',
        fontWeight: 'bold'
    },
    saveBtn: {
        flex: 2,
        backgroundColor: '#7c3aed',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 16,
        gap: 8
    },
    saveText: {
        color: 'white',
        fontWeight: 'bold'
    }
});
