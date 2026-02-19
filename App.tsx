import React, { useMemo } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { View, Text } from 'react-native';
import { SmartHeroGallery } from './src/screens/SmartHeroGallery';
import { useGallery } from './src/hooks/useGallary';
import { buildPages } from './src/utils/buildPages';

export default function App() {

  const { gallery, loading } = useGallery();
  const pages = useMemo(() => {
    return buildPages(gallery);
  }, [gallery]);

  if (loading) {
    return (
      <GestureHandlerRootView style={{ flex: 1 }}>
        <View style={{ flex:1,justifyContent:'center',alignItems:'center'}}>
          <Text>Loading...</Text>
        </View>
      </GestureHandlerRootView>
    );
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <View style={{ flex:1 }}>
        <View style={{ flex:1 }}>
          <SmartHeroGallery />
        </View>
      </View>
    </GestureHandlerRootView>
  );
}
