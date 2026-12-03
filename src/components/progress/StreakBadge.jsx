import { View, Text } from 'react-native'
import { useProgress } from '../../hooks/useProgress.js'
import Icon from '../ui/Icon.jsx'

export default function StreakBadge() {
  const { streakData } = useProgress()
  return (
    <View className="flex-row items-center gap-1 rounded-full bg-orange-200 px-2.5 py-1">
      {/* Was: <Text …>🔥 {streakData.currentStreak}</Text> — flame icon since 2026-11-13. */}
      <Icon name="flame" size={13} tone="accent" />
      <Text className="text-xs font-semibold text-orange-900">{streakData.currentStreak}</Text>
    </View>
  )
}
