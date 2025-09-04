import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import AppHeader from '../../components/common/AppHeader';
import { useTheme } from '../../context/ThemeContext';

const AICoachScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const [conversation, setConversation] = useState([
    { 
      id: '1', 
      type: 'ai', 
      message: "Hey there! I'm your AI training partner. How can I help with your fitness goals today?",
      options: [
        "Create a workout plan",
        "Analyze my progress",
        "Form check",
        "Nutrition advice"
      ]
    }
  ]);
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [userProfile, setUserProfile] = useState({
    fitnessLevel: 'intermediate',
    primaryGoal: 'strength',
    workoutsPerWeek: 4,
    recentProgress: '+5% strength gain',
    focusAreas: ['chest', 'back', 'legs']
  });
  
  const scrollViewRef = useRef();
  const animatedValue = useRef(new Animated.Value(0)).current;
  
  // Simulate AI response
  const handleSendMessage = (text) => {
    // Add user message
    const userMessage = {
      id: Date.now().toString(),
      type: 'user',
      message: text || inputText
    };
    
    setConversation(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);
    
    // Simulate AI thinking and responding
    setTimeout(() => {
      generateAIResponse(text || inputText);
      setIsTyping(false);
    }, 1500);
  };
  
  const generateAIResponse = (userInput) => {
    let response;
    
    // Simple pattern matching for demo purposes
    if (userInput.toLowerCase().includes('workout') || 
        userInput === "Create a workout plan") {
      response = {
        id: Date.now().toString(),
        type: 'ai',
        message: "Based on your profile and recent progress, I've created a personalized workout plan focusing on your strength goals.",
        workoutPlan: {
          title: "Progressive Strength Plan",
          days: [
            {
              day: "Monday",
              focus: "Chest & Triceps",
              exercises: [
                { name: "Bench Press", sets: 4, reps: "6-8", rest: "90 sec" },
                { name: "Incline Dumbbell Press", sets: 3, reps: "8-10", rest: "60 sec" },
                { name: "Tricep Dips", sets: 3, reps: "10-12", rest: "60 sec" }
              ]
            },
            {
              day: "Wednesday",
              focus: "Back & Biceps",
              exercises: [
                { name: "Deadlifts", sets: 4, reps: "5-6", rest: "120 sec" },
                { name: "Pull-ups", sets: 3, reps: "8-10", rest: "90 sec" },
                { name: "Barbell Rows", sets: 3, reps: "8-10", rest: "60 sec" }
              ]
            },
            {
              day: "Friday",
              focus: "Legs & Shoulders",
              exercises: [
                { name: "Squats", sets: 4, reps: "6-8", rest: "120 sec" },
                { name: "Overhead Press", sets: 3, reps: "8-10", rest: "90 sec" },
                { name: "Romanian Deadlifts", sets: 3, reps: "8-10", rest: "90 sec" }
              ]
            }
          ]
        }
      };
    } else if (userInput.toLowerCase().includes('progress') || 
               userInput === "Analyze my progress") {
      response = {
        id: Date.now().toString(),
        type: 'ai',
        message: "I've analyzed your recent workout data and noticed some interesting patterns:",
        progressAnalysis: {
          strengthTrend: "+5% in compound lifts",
          consistencyScore: "85%",
          areas: [
            { name: "Chest", progress: "Strong improvement", value: 85 },
            { name: "Back", progress: "Steady progress", value: 70 },
            { name: "Legs", progress: "Needs attention", value: 55 }
          ],
          recommendation: "Your upper body is developing well, but I recommend increasing focus on leg training. Try adding an extra leg day or increasing intensity on your current leg workouts."
        }
      };
    } else if (userInput.toLowerCase().includes('form') || 
               userInput === "Form check") {
      response = {
        id: Date.now().toString(),
        type: 'ai',
        message: "I'd be happy to check your form! Upload a video of your exercise, and I'll analyze it for proper technique.",
        formCheck: {
          uploadPrompt: true,
          supportedExercises: ["Squat", "Deadlift", "Bench Press", "Overhead Press"]
        }
      };
    } else if (userInput.toLowerCase().includes('nutrition') || 
               userInput === "Nutrition advice") {
      response = {
        id: Date.now().toString(),
        type: 'ai',
        message: "Based on your strength training goals and current metrics, here's my nutrition recommendation:",
        nutritionAdvice: {
          dailyCalories: 2800,
          macros: [
            { name: "Protein", amount: "180g", percentage: 30 },
            { name: "Carbs", amount: "320g", percentage: 50 },
            { name: "Fats", amount: "60g", percentage: 20 }
          ],
          mealPlan: "Focus on protein-rich foods after workouts, and ensure adequate carbohydrate intake to fuel your training sessions.",
          hydration: "Aim for 3-4 liters of water daily, especially on training days."
        }
      };
    } else {
      response = {
        id: Date.now().toString(),
        type: 'ai',
        message: "I'm here to help with your fitness journey. Would you like me to:",
        options: [
          "Create a workout plan",
          "Analyze my progress",
          "Form check",
          "Nutrition advice"
        ]
      };
    }
    
    setConversation(prev => [...prev, response]);
  };
  
  // Render different types of AI responses
  const renderMessageContent = (item) => {
    if (item.type === 'user') {
      return (
        <View style={[styles.messageBubble, styles.userBubble, { backgroundColor: colors.primary }]}>
          <Text style={[styles.messageText, { color: colors.textInverse }]}>{item.message}</Text>
        </View>
      );
    }
    
    return (
      <View style={[styles.messageBubble, styles.aiBubble, { backgroundColor: colors.surface }]}>
        <Text style={[styles.messageText, { color: colors.text }]}>{item.message}</Text>
        
        {/* Workout Plan */}
        {item.workoutPlan && (
          <View style={[styles.workoutPlanCard, { backgroundColor: colors.background }]}>
            <Text style={[styles.workoutPlanTitle, { color: colors.primary }]}>{item.workoutPlan.title}</Text>
            
            {item.workoutPlan.days.map((day, index) => (
              <View key={index} style={styles.workoutDay}>
                <Text style={[styles.workoutDayTitle, { color: colors.text }]}>
                  {day.day} - {day.focus}
                </Text>
                
                {day.exercises.map((exercise, exIndex) => (
                  <View key={exIndex} style={[styles.exerciseItem, { borderBottomColor: colors.border }]}>
                    <Text style={[styles.exerciseName, { color: colors.text }]}>{exercise.name}</Text>
                    <Text style={[styles.exerciseDetails, { color: colors.textSecondary }]}>
                      {exercise.sets} sets × {exercise.reps} reps • {exercise.rest} rest
                    </Text>
                  </View>
                ))}
              </View>
            ))}
            
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: colors.primary }]}
              onPress={() => alert("Workout plan saved to your calendar!")}
            >
              <Ionicons name="calendar" size={18} color={colors.textInverse} />
              <Text style={[styles.actionButtonText, { color: colors.textInverse }]}>Add to Calendar</Text>
            </TouchableOpacity>
          </View>
        )}
        
        {/* Progress Analysis */}
        {item.progressAnalysis && (
          <View style={[styles.analysisCard, { backgroundColor: colors.background }]}>
            <View style={styles.metricRow}>
              <View style={styles.metric}>
                <Text style={[styles.metricValue, { color: colors.primary }]}>{item.progressAnalysis.strengthTrend}</Text>
                <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Strength</Text>
              </View>
              <View style={styles.metric}>
                <Text style={[styles.metricValue, { color: colors.primary }]}>{item.progressAnalysis.consistencyScore}</Text>
                <Text style={[styles.metricLabel, { color: colors.textSecondary }]}>Consistency</Text>
              </View>
            </View>
            
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Area Progress</Text>
            
            {item.progressAnalysis.areas.map((area, index) => (
              <View key={index} style={styles.progressArea}>
                <View style={styles.progressHeader}>
                  <Text style={[styles.progressAreaName, { color: colors.text }]}>{area.name}</Text>
                  <Text style={[styles.progressAreaStatus, { color: colors.textSecondary }]}>{area.progress}</Text>
                </View>
                <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
                  <View 
                    style={[
                      styles.progressFill, 
                      { 
                        width: `${area.value}%`, 
                        backgroundColor: area.value < 60 ? colors.error : colors.primary 
                      }
                    ]} 
                  />
                </View>
              </View>
            ))}
            
            <View style={[styles.recommendationBox, { borderColor: colors.border }]}>
              <Ionicons name="bulb-outline" size={20} color={colors.primary} />
              <Text style={[styles.recommendationText, { color: colors.text }]}>
                {item.progressAnalysis.recommendation}
              </Text>
            </View>
          </View>
        )}
        
        {/* Form Check */}
        {item.formCheck && (
          <View style={[styles.formCheckCard, { backgroundColor: colors.background }]}>
            <TouchableOpacity 
              style={[styles.uploadButton, { borderColor: colors.primary }]}
              onPress={() => alert("Video upload functionality would open here")}
            >
              <Ionicons name="camera" size={24} color={colors.primary} />
              <Text style={[styles.uploadButtonText, { color: colors.primary }]}>Upload Exercise Video</Text>
            </TouchableOpacity>
            
            <Text style={[styles.supportedTitle, { color: colors.textSecondary }]}>Supported Exercises:</Text>
            <View style={styles.exerciseTagsContainer}>
              {item.formCheck.supportedExercises.map((exercise, index) => (
                <View key={index} style={[styles.exerciseTag, { backgroundColor: colors.primary + '20' }]}>
                  <Text style={[styles.exerciseTagText, { color: colors.primary }]}>{exercise}</Text>
                </View>
              ))}
            </View>
          </View>
        )}
        
        {/* Nutrition Advice */}
        {item.nutritionAdvice && (
          <View style={[styles.nutritionCard, { backgroundColor: colors.background }]}>
            <View style={styles.calorieContainer}>
              <Text style={[styles.calorieValue, { color: colors.primary }]}>{item.nutritionAdvice.dailyCalories}</Text>
              <Text style={[styles.calorieLabel, { color: colors.textSecondary }]}>Daily Calories</Text>
            </View>
            
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Macronutrient Breakdown</Text>
            
            <View style={styles.macrosContainer}>
              {item.nutritionAdvice.macros.map((macro, index) => (
                <View key={index} style={styles.macroItem}>
                  <View style={[styles.macroCircle, { 
                    borderColor: index === 0 ? '#FF6B6B' : index === 1 ? '#4ECDC4' : '#FFD166',
                    borderWidth: 3
                  }]}>
                    <Text style={[styles.macroPercentage, { color: colors.text }]}>{macro.percentage}%</Text>
                  </View>
                  <Text style={[styles.macroName, { color: colors.text }]}>{macro.name}</Text>
                  <Text style={[styles.macroAmount, { color: colors.textSecondary }]}>{macro.amount}</Text>
                </View>
              ))}
            </View>
            
            <View style={[styles.adviceBox, { borderColor: colors.border }]}>
              <Text style={[styles.adviceTitle, { color: colors.text }]}>Meal Strategy:</Text>
              <Text style={[styles.adviceText, { color: colors.textSecondary }]}>{item.nutritionAdvice.mealPlan}</Text>
            </View>
            
            <View style={[styles.adviceBox, { borderColor: colors.border }]}>
              <Text style={[styles.adviceTitle, { color: colors.text }]}>Hydration:</Text>
              <Text style={[styles.adviceText, { color: colors.textSecondary }]}>{item.nutritionAdvice.hydration}</Text>
            </View>
            
            <TouchableOpacity 
              style={[styles.actionButton, { backgroundColor: colors.primary }]}
              onPress={() => alert("Nutrition plan saved!")}
            >
              <Ionicons name="nutrition" size={18} color={colors.textInverse} />
              <Text style={[styles.actionButtonText, { color: colors.textInverse }]}>Save Nutrition Plan</Text>
            </TouchableOpacity>
          </View>
        )}
        
        {/* Quick Response Options */}
        {item.options && (
          <View style={styles.optionsContainer}>
            {item.options.map((option, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.optionButton, { backgroundColor: colors.primary + '20' }]}
                onPress={() => handleSendMessage(option)}
              >
                <Text style={[styles.optionText, { color: colors.primary }]}>{option}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}
      </View>
    );
  };
  
  // Scroll to bottom when conversation updates
  useEffect(() => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [conversation]);
  
  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AppHeader 
        title="AI Coach"
        showLogo={true}
        leftIcon={<Ionicons name="arrow-back" size={24} color={colors.text} />}
        onLeftPress={() => navigation.goBack()}
      />
      
      <View style={styles.profileBanner}>
        <View style={styles.profileInfo}>
          <Text style={[styles.profileTitle, { color: colors.text }]}>Your Training Profile</Text>
          <Text style={[styles.profileDetail, { color: colors.textSecondary }]}>
            {userProfile.fitnessLevel} • {userProfile.primaryGoal} • {userProfile.workoutsPerWeek}x weekly
          </Text>
        </View>
        <TouchableOpacity 
          style={[styles.editButton, { backgroundColor: colors.primary + '20' }]}
          onPress={() => alert("Edit profile functionality would open here")}
        >
          <Text style={[styles.editButtonText, { color: colors.primary }]}>Edit</Text>
        </TouchableOpacity>
      </View>
      
      <ScrollView
        ref={scrollViewRef}
        style={styles.conversationContainer}
        contentContainerStyle={styles.conversationContent}
      >
        {conversation.map(item => (
          <View key={item.id} style={[
            styles.messageContainer,
            item.type === 'user' ? styles.userMessageContainer : styles.aiMessageContainer
          ]}>
            {item.type === 'ai' && (
              <View style={[styles.avatarContainer, { backgroundColor: colors.primary }]}>
                <Ionicons name="fitness" size={16} color={colors.textInverse} />
              </View>
            )}
            {renderMessageContent(item)}
          </View>
        ))}
        
        {isTyping && (
          <View style={[styles.messageContainer, styles.aiMessageContainer]}>
            <View style={[styles.avatarContainer, { backgroundColor: colors.primary }]}>
              <Ionicons name="fitness" size={16} color={colors.textInverse} />
            </View>
            <View style={[styles.messageBubble, styles.aiBubble, { backgroundColor: colors.surface, paddingVertical: 15 }]}>
              <View style={styles.typingIndicator}>
                <View style={[styles.typingDot, { backgroundColor: colors.textSecondary }]} />
                <View style={[styles.typingDot, { backgroundColor: colors.textSecondary }]} />
                <View style={[styles.typingDot, { backgroundColor: colors.textSecondary }]} />
              </View>
            </View>
          </View>
        )}
      </ScrollView>
      
      <View style={[styles.inputContainer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <TextInput
          style={[styles.input, { color: colors.text, backgroundColor: colors.background }]}
          placeholder="Ask your AI coach..."
          placeholderTextColor={colors.textTertiary}
          value={inputText}
          onChangeText={setInputText}
        />
        <TouchableOpacity 
          style={[styles.sendButton, { backgroundColor: colors.primary }]}
          onPress={() => handleSendMessage()}
          disabled={!inputText.trim()}
        >
          <Ionicons name="send" size={18} color={colors.textInverse} />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  profileBanner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  profileInfo: {
    flex: 1,
  },
  profileTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  profileDetail: {
    fontSize: 14,
  },
  editButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  conversationContainer: {
    flex: 1,
  },
  conversationContent: {
    padding: 16,
    paddingBottom: 24,
  },
  messageContainer: {
    flexDirection: 'row',
    marginBottom: 16,
    alignItems: 'flex-end',
  },
  userMessageContainer: {
    justifyContent: 'flex-end',
  },
  aiMessageContainer: {
    justifyContent: 'flex-start',
  },
  avatarContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  messageBubble: {
    maxWidth: '80%',
    padding: 12,
    borderRadius: 18,
  },
  userBubble: {
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    borderBottomLeftRadius: 4,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
  },
  optionsContainer: {
    marginTop: 12,
  },
  optionButton: {
    padding: 12,
    borderRadius: 12,
    marginBottom: 8,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 12,
    borderTopWidth: 1,
    alignItems: 'center',
  },
  input: {
    flex: 1,
    height: 44,
    borderRadius: 22,
    paddingHorizontal: 16,
    marginRight: 8,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  typingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typingDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 4,
    opacity: 0.7,
  },
  workoutPlanCard: {
    marginTop: 12,
    borderRadius: 12,
    padding: 16,
  },
  workoutPlanTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  workoutDay: {
    marginBottom: 16,
  },
  workoutDayTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  exerciseItem: {
    paddingVertical: 8,
    borderBottomWidth: 1,
  },
  exerciseName: {
    fontSize: 15,
    fontWeight: '500',
  },
  exerciseDetails: {
    fontSize: 14,
    marginTop: 2,
  },
  actionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 12,
    marginTop: 8,
  },
  actionButtonText: {
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 8,
  },
  analysisCard: {
    marginTop: 12,
    borderRadius: 12,
    padding: 16,
  },
  metricRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  metric: {
    alignItems: 'center',
  },
  metricValue: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 4,
  },
  metricLabel: {
    fontSize: 14,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  progressArea: {
    marginBottom: 12,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  progressAreaName: {
    fontSize: 14,
    fontWeight: '500',
  },
  progressAreaStatus: {
    fontSize: 14,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
  },
  recommendationBox: {
    flexDirection: 'row',
    padding: 12,
    borderWidth: 1,
    borderRadius: 8,
    marginTop: 16,
    alignItems: 'flex-start',
  },
  recommendationText: {
    fontSize: 14,
    lineHeight: 20,
    flex: 1,
    marginLeft: 8,
  },
  formCheckCard: {
    marginTop: 12,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  uploadButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderWidth: 2,
    borderRadius: 12,
    borderStyle: 'dashed',
    marginBottom: 16,
  },
  uploadButtonText: {
    fontSize: 16,
    fontWeight: '500',
    marginLeft: 8,
  },
  supportedTitle: {
    fontSize: 14,
    marginBottom: 8,
    alignSelf: 'flex-start',
  },
  exerciseTagsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  exerciseTag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    marginRight: 8,
    marginBottom: 8,
  },
  exerciseTagText: {
    fontSize: 14,
    fontWeight: '500',
  },
  nutritionCard: {
    marginTop: 12,
    borderRadius: 12,
    padding: 16,
  },
  calorieContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  calorieValue: {
    fontSize: 24,
    fontWeight: '700',
  },
  calorieLabel: {
    fontSize: 14,
  },
  macrosContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  macroItem: {
    alignItems: 'center',
  },
  macroCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  macroPercentage: {
    fontSize: 16,
    fontWeight: '700',
  },
  macroName: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 2,
  },
  macroAmount: {
    fontSize: 14,
  },
  adviceBox: {
    padding: 12,
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 12,
  },
  adviceTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 4,
  },
  adviceText: {
    fontSize: 14,
    lineHeight: 20,
  },
});

export default AICoachScreen;
