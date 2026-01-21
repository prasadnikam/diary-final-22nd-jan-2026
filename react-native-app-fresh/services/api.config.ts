import Constants from 'expo-constants';
import { Platform } from 'react-native';

const localhost = Platform.OS === 'android' ? 'http://192.168.1.3:8000' : 'http://localhost:8000';

const ENV = {
    dev: {
        apiUrl: `${localhost}/api`,
    },
    prod: {
        apiUrl: 'https://your-production-url.com/api', // TODO: Replace with actual prod URL
    }
};

const getEnvVars = (env = Constants.expoConfig?.extra?.env || 'dev') => {
    // What is __DEV__ ?
    // This variable is set to true when react-native is running in Dev mode.
    // __DEV__ is true when run locally, but false when published.
    if (__DEV__) {
        return ENV.dev;
    } else {
        return ENV.prod;
    }
};

export const config = getEnvVars();
