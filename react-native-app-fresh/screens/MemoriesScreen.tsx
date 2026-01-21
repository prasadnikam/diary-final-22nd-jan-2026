import React from 'react';
import { View, StyleSheet } from 'react-native';
import MemoriesNavigator from '../navigation/MemoriesNavigator';

export default function MemoriesScreen() {
    return (
        <View style={styles.container}>
            <MemoriesNavigator />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    }
});
