import { useState, useCallback } from 'react';
import { getToken } from 'firebase/messaging';
import { messaging } from '../firebase';

export const usePushNotifications = () => {
  const [fcmToken, setFcmToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const requestPermissionAndGetToken = useCallback(async () => {
    try {
      if (!messaging) {
        throw new Error('Firebase messaging is not supported in this environment.');
      }

      console.log('Requesting notification permission...');
      const permission = await Notification.requestPermission();
      
      if (permission === 'granted') {
        console.log('Notification permission granted.');
        
        // This is the VAPID key provided from your Firebase Console
        const vapidKey = 'BD09za9TaQJF12prluNtUO71CvnBb0tk23bEPD6YohvksLmCSrgK4UAFVZAp3XTBLsi6fuCwc7Q4hzvpJYBDLvM';
        
        const currentToken = await getToken(messaging, { vapidKey });
        
        if (currentToken) {
          console.log('FCM Token received:', currentToken);
          setFcmToken(currentToken);
          
          // TODO: In a production app, this is where you would send the token 
          // to your backend database (e.g. updating the current user's document in Firestore or PostgreSQL)
          // so the backend knows *which* device to send push notifications to.
          
          return currentToken;
        } else {
          console.warn('No registration token available. Request permission to generate one.');
          setError('No registration token available.');
        }
      } else {
        console.warn('Notification permission denied by user.');
        setError('Notification permission denied.');
      }
    } catch (err: any) {
      console.error('An error occurred while retrieving token. ', err);
      setError(err.message || 'An error occurred while retrieving the push notification token.');
    }
  }, []);

  return { requestPermissionAndGetToken, fcmToken, error };
};
