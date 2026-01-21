import React, { useState, useRef, useEffect } from 'react';
import { View, Text, StyleSheet, PanResponder, Animated, Dimensions } from 'react-native';
import { Vibe } from '../../types';

interface VibeCheckProps {
    onVibeChange: (vibe: Vibe) => void;
    initialVibe?: Vibe;
}

const GRAPH_SIZE = 300;
const INDICATOR_SIZE = 48; // Size of the draggable emoji

export const VibeCheck: React.FC<VibeCheckProps> = ({ onVibeChange, initialVibe }) => {
    // Initial position center (0,0 in our logic, but (size/2, size/2) in view coords)
    const pan = useRef(new Animated.ValueXY()).current;

    // Convert view coordinates (0 to GRAPH_SIZE) to logic coordinates (-1 to 1)
    const getLogicalCoordinates = (x: number, y: number) => {
        const normalizedX = (x / GRAPH_SIZE) * 2 - 1;
        const normalizedY = -((y / GRAPH_SIZE) * 2 - 1); // Invert Y because screen Y goes down
        return {
            energy: Math.max(-1, Math.min(1, normalizedY)),
            positivity: Math.max(-1, Math.min(1, normalizedX))
        };
    };

    // Convert logic coordinates (-1 to 1) to view coordinates (0 to GRAPH_SIZE)
    const getViewCoordinates = (energy: number, positivity: number) => {
        const x = ((positivity + 1) / 2) * GRAPH_SIZE;
        const y = ((-energy + 1) / 2) * GRAPH_SIZE;
        // Clamp to ensure it stays within bounds
        return {
            x: Math.max(0, Math.min(GRAPH_SIZE, x)),
            y: Math.max(0, Math.min(GRAPH_SIZE, y))
        };
    };

    const getViewFromLogical = (energy: number, positivity: number) => {
        // Fix for initial center when 0,0
        const x = ((positivity + 1) / 2) * (GRAPH_SIZE);
        const y = ((-energy + 1) / 2) * (GRAPH_SIZE);
        return { x, y };
    };

    const [currentVibe, setCurrentVibe] = useState<Vibe>(initialVibe || {
        energy: 0,
        positivity: 0,
        label: 'Neutral',
        emoji: '😐'
    });

    useEffect(() => {
        if (initialVibe) {
            const coords = getViewFromLogical(initialVibe.energy, initialVibe.positivity);
            // Offset by half indicator size to center it
            pan.setValue({ x: coords.x - INDICATOR_SIZE / 2, y: coords.y - INDICATOR_SIZE / 2 });
        } else {
            // Default center
            pan.setValue({ x: (GRAPH_SIZE / 2) - INDICATOR_SIZE / 2, y: (GRAPH_SIZE / 2) - INDICATOR_SIZE / 2 });
        }
    }, []);

    const determineVibe = (energy: number, positivity: number): { label: string; emoji: string } => {
        const isHighEnergy = energy > 0;
        const isPositive = positivity > 0;
        const energyMagnitude = Math.abs(energy);
        const positivityMagnitude = Math.abs(positivity);

        // Center / Neutral zone
        if (energyMagnitude < 0.2 && positivityMagnitude < 0.2) {
            return { label: 'Neutral', emoji: '😐' };
        }

        if (isHighEnergy && isPositive) {
            if (energy > 0.6 && positivity > 0.6) return { label: 'Excited!', emoji: '🤩' };
            return { label: 'Energetic', emoji: '😃' };
        } else if (!isHighEnergy && isPositive) {
            if (energy < -0.6 && positivity > 0.6) return { label: 'Zen', emoji: '🧘' };
            return { label: 'Chill', emoji: '😌' };
        } else if (isHighEnergy && !isPositive) {
            if (energy > 0.6 && positivity < -0.6) return { label: 'Angry', emoji: '🤬' };
            return { label: 'Stressed', emoji: '😫' };
        } else {
            // Low Energy, Negative
            if (energy < -0.6 && positivity < -0.6) return { label: 'Depressed', emoji: '😭' };
            return { label: 'Tired', emoji: '😢' };
        }
    };

    const panResponder = useRef(
        PanResponder.create({
            onStartShouldSetPanResponder: () => true,
            onPanResponderGrant: () => {
                pan.setOffset({
                    x: (pan.x as any)._value,
                    y: (pan.y as any)._value
                });
                pan.setValue({ x: 0, y: 0 });
            },
            onPanResponderMove: (_, gestureState) => {
                // Determine new position relative to the graph container
                // We need to constrian the movement within the box
                // This rough estimation works because we update state and snap on release,
                // but visual clamping during drag needs better math or simply allow overflow visually

                return Animated.event([
                    null,
                    { dx: pan.x, dy: pan.y }
                ], { useNativeDriver: false })(_, gestureState);
            },
            onPanResponderRelease: (_, gestureState) => {
                pan.flattenOffset();

                // Get final values
                const currentX = (pan.x as any)._value + INDICATOR_SIZE / 2; // Center point
                const currentY = (pan.y as any)._value + INDICATOR_SIZE / 2; // Center point

                // Clamp values for logic
                const clampedX = Math.max(0, Math.min(GRAPH_SIZE, currentX));
                const clampedY = Math.max(0, Math.min(GRAPH_SIZE, currentY));

                // Animate to clamped position if went out of bounds
                if (currentX !== clampedX || currentY !== clampedY) {
                    Animated.spring(pan, {
                        toValue: { x: clampedX - INDICATOR_SIZE / 2, y: clampedY - INDICATOR_SIZE / 2 },
                        useNativeDriver: false
                    }).start();
                }

                const { energy, positivity } = getLogicalCoordinates(clampedX, clampedY);
                const { label, emoji } = determineVibe(energy, positivity);

                const newVibe = { energy, positivity, label, emoji };
                setCurrentVibe(newVibe);
                onVibeChange(newVibe);
            },
            onPanResponderTerminate: () => {
                // Snap back or handle cancel
            }
        })
    ).current;

    // We listen to the animated value to update the label in real-time? 
    // For performance, we might just update on release, but let's try to update the local state for the label display 
    // by adding a listener if needed. For now, onRelease update is safer for performance.

    // Add listener to update label while dragging (throttled)
    useEffect(() => {
        const id = pan.addListener((value) => {
            const currentX = value.x + INDICATOR_SIZE / 2;
            const currentY = value.y + INDICATOR_SIZE / 2;

            // Check bounds
            if (currentX >= 0 && currentX <= GRAPH_SIZE && currentY >= 0 && currentY <= GRAPH_SIZE) {
                const { energy, positivity } = getLogicalCoordinates(currentX, currentY);
                const { label, emoji } = determineVibe(energy, positivity);
                // Only update if changed to avoid too many renders
                if (label !== currentVibe.label) {
                    setCurrentVibe({ energy, positivity, label, emoji });
                }
            }
        });
        return () => pan.removeListener(id);
    }, [currentVibe.label]);


    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>VIBE CHECK</Text>
                <View style={styles.vibeBadge}>
                    <Text style={styles.vibeEmoji}>{currentVibe.emoji}</Text>
                    <Text style={styles.vibeLabel}>{currentVibe.label.toUpperCase()}</Text>
                </View>
            </View>

            <View style={styles.graphContainer}>
                {/* Background Grid */}
                <View style={styles.grid}>
                    <View style={styles.xAxis} />
                    <View style={styles.yAxis} />

                    <Text style={[styles.axisLabel, styles.labelTop]}>HIGH ENERGY</Text>
                    <Text style={[styles.axisLabel, styles.labelBottom]}>LOW ENERGY</Text>
                    <Text style={[styles.axisLabel, styles.labelLeft]}>NEGATIVE</Text>
                    <Text style={[styles.axisLabel, styles.labelRight]}>POSITIVE</Text>

                    {/* Radial Background effect (approximated with views) */}
                    <View style={styles.centerRefine} />
                </View>

                {/* Draggable Area */}
                <Animated.View
                    style={{
                        transform: [{ translateX: pan.x }, { translateY: pan.y }],
                        position: 'absolute',
                        width: INDICATOR_SIZE,
                        height: INDICATOR_SIZE,
                        justifyContent: 'center',
                        alignItems: 'center',
                        zIndex: 10
                    }}
                    {...panResponder.panHandlers}
                >
                    <View style={styles.knob}>
                        <Text style={{ fontSize: 24 }}>{currentVibe.emoji}</Text>
                    </View>
                </Animated.View>
            </View>

            <Text style={styles.footerText}>Drag to map your energy & mood</Text>
        </View>
    );
};

const styles = StyleSheet.create({
    container: {
        backgroundColor: '#F8FAFC',
        borderRadius: 24,
        padding: 20,
        alignItems: 'center',
        marginVertical: 10,
        // Shadow
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 2,
        },
        shadowOpacity: 0.05,
        shadowRadius: 3.84,
        elevation: 5,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        width: '100%',
        marginBottom: 20,
        alignItems: 'center'
    },
    headerTitle: {
        fontSize: 12,
        fontWeight: 'bold',
        color: '#94A3B8',
        letterSpacing: 1
    },
    vibeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#fff',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#F1F5F9',
        gap: 6
    },
    vibeEmoji: {
        fontSize: 16
    },
    vibeLabel: {
        fontSize: 12,
        fontWeight: '700',
        color: '#475569'
    },
    graphContainer: {
        width: GRAPH_SIZE,
        height: GRAPH_SIZE,
        backgroundColor: '#fff',
        borderRadius: 20,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        overflow: 'hidden', // Contain the knob visual bounds if needed, but we want it to overlap slightly
        position: 'relative'
    },
    grid: {
        width: '100%',
        height: '100%',
        position: 'absolute',
        justifyContent: 'center',
        alignItems: 'center'
    },
    xAxis: {
        position: 'absolute',
        width: '100%',
        height: 1,
        backgroundColor: '#F1F5F9'
    },
    yAxis: {
        position: 'absolute',
        width: 1,
        height: '100%',
        backgroundColor: '#F1F5F9'
    },
    axisLabel: {
        position: 'absolute',
        fontSize: 10,
        fontWeight: '600',
        color: '#CBD5E1',
        letterSpacing: 0.5
    },
    labelTop: { top: 10 },
    labelBottom: { bottom: 10 },
    labelLeft: { left: 10, transform: [{ rotate: '-90deg' }], marginLeft: -15 }, // Adjust origin
    labelRight: { right: 10, transform: [{ rotate: '90deg' }], marginRight: -15 },

    centerRefine: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#F8FAFC',
        opacity: 0.5
    },
    knob: {
        width: INDICATOR_SIZE,
        height: INDICATOR_SIZE,
        borderRadius: INDICATOR_SIZE / 2,
        backgroundColor: '#fff',
        justifyContent: 'center',
        alignItems: 'center',
        // Shadow for knob
        shadowColor: "#000",
        shadowOffset: {
            width: 0,
            height: 4,
        },
        shadowOpacity: 0.15,
        shadowRadius: 4,
        elevation: 8,
        borderWidth: 4,
        borderColor: '#FEF3C7' // Light yellow border
    },
    footerText: {
        marginTop: 16,
        fontSize: 12,
        color: '#94A3B8',
        fontWeight: '500'
    }
});
