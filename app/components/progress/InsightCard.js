import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Card from '../common/Card';

/**
 * InsightCard component
 * Shows an AI-generated insight with an action button
 * 
 * @param {Object} props
 * @param {Object} props.insight - Insight object with title, text, icon, and color
 * @param {Object} props.colors - Theme colors
 * @param {Function} props.onActionPress - Function to call when action button is pressed
 */
const InsightCard = ({ insight, colors, onActionPress }) => {
  return (
    <Card style={styles.container}>
      <View style={styles.header}>
        <View style={[styles.iconContainer, { backgroundColor: insight.color + '20' }]}>
          <Ionicons name={insight.icon} size={20} color={insight.color} />
        </View>
        <Text style={[styles.title, { color: colors.text }]}>{insight.title}</Text>
      </View>
      
      <Text style={[styles.text, { color: colors.textSecondary }]}>
        {insight.text}
      </Text>
      
      <View style={styles.actions}>
        <TouchableOpacity 
          style={styles.actionButton}
          onPress={onActionPress}
        >
          <Text style={[styles.actionText, { color: insight.color }]}>
            Apply Insight
          </Text>
        </TouchableOpacity>
      </View>
    </Card>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: 16,
    marginBottom: 12,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
  },
  text: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
  actionButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '500',
  }
});

export default InsightCard;
