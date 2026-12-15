import React, { useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import { AppText } from './AppText';
import { colors } from './theme';

type Listener = (message: string) => void;

const listeners = new Set<Listener>();

/** 어디서든 부르는 토스트 — 딥차콜 알약 + 흰 글자, 1.7초 (디자인 시스템 §6-11) */
export function showToast(message: string): void {
  listeners.forEach((listener) => listener(message));
}

export function ToastHost() {
  const [message, setMessage] = useState<string | null>(null);
  const opacity = useRef(new Animated.Value(0)).current;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const listener: Listener = (text) => {
      setMessage(text);
      Animated.timing(opacity, { toValue: 1, duration: 140, useNativeDriver: true }).start();
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => {
        Animated.timing(opacity, { toValue: 0, duration: 220, useNativeDriver: true }).start(({ finished }) => {
          if (finished) setMessage(null);
        });
      }, 1700);
    };
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      if (timer.current) clearTimeout(timer.current);
    };
  }, [opacity]);

  if (!message) return null;
  return (
    <View pointerEvents="none" style={styles.host}>
      <Animated.View style={[styles.pill, { opacity }]}>
        <AppText size={13.5} weight="bold" color="#FFFFFF">
          {message}
        </AppText>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  host: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 96,
    alignItems: 'center'
  },
  pill: {
    backgroundColor: colors.ink,
    paddingHorizontal: 18,
    paddingVertical: 11,
    borderRadius: 999
  }
});
