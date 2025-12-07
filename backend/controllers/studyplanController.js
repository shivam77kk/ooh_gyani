import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Generate study plan
export const generateStudyPlan = async (req, res) => {
  try {
    const {
      subject,
      studyHours,
      deadline,
      currentLevel = 'intermediate',
      studyGoals = '',
      preferredStudyTime = 'flexible',
      learningStyle = 'mixed'
    } = req.body;

    const deadlineDate = new Date(deadline);
    const currentDate = new Date();
    const daysUntilDeadline = Math.ceil((deadlineDate - currentDate) / (1000 * 60 * 60 * 24));
    const totalStudyHours = parseInt(studyHours);
    const hoursPerDay = Math.ceil(totalStudyHours / daysUntilDeadline);

    const prompt = `Create a comprehensive and personalized study plan with the following specifications:
**Subject**: ${subject}
**Total Available Study Hours**: ${totalStudyHours} hours
**Deadline**: ${deadline} (${daysUntilDeadline} days from now)
**Average Hours per Day**: ${hoursPerDay} hours
**Current Level**: ${currentLevel}
**Study Goals**: ${studyGoals || 'General mastery of the subject'}
**Preferred Study Time**: ${preferredStudyTime}
**Learning Style**: ${learningStyle}
Please create a detailed study plan that includes:
1. **Study Schedule Overview**
   - Daily time allocation
   - Weekly milestones
   - Key topics to cover each week
2. **Week-by-Week Breakdown** (structure for ${Math.ceil(daysUntilDeadline / 7)} weeks)
   - Week X: Focus areas, topics, activities, and goals
   - Recommended study methods based on learning style
   - Practice exercises or assessments
3. **Daily Study Structure**
   - Optimal study session length
   - Break recommendations
   - Review and reinforcement strategies
4. **Study Techniques Recommendations**
   - Specific methods that match the ${learningStyle} learning style
   - Active learning strategies
   - Memory retention techniques
5. **Progress Tracking**
   - Weekly checkpoints
   - Self-assessment methods
   - Adjustment strategies
6. **Resources and Materials**
   - Types of study materials to focus on
   - Practice resources
   - Reference materials
7. **Final Preparation Strategy**
   - Last-week intensive review
   - Stress management tips
   - Final assessment preparation
Make the plan realistic, achievable, and tailored to the ${currentLevel} level. Include motivational elements and flexibility for adjustments.
Format the response as a structured text that's easy to read and follow.`;

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const studyPlan = response.text();

      res.json({
        success: true,
        message: 'Study plan generated successfully',
        planDetails: {
          subject,
          totalStudyHours,
          deadline: deadlineDate,
          daysUntilDeadline,
          hoursPerDay,
          currentLevel,
          learningStyle
        },
        studyPlan,
        createdAt: new Date()
      });
    } catch (aiError) {
      console.error('Gemini AI Study Plan Error:', aiError);
      const fallbackPlan = `# Study Plan for ${subject}
## Overview
- **Subject**: ${subject}
- **Total Study Hours**: ${totalStudyHours} hours
- **Days Until Deadline**: ${daysUntilDeadline} days
- **Recommended Hours per Day**: ${hoursPerDay} hours
- **Current Level**: ${currentLevel}
## Weekly Schedule Template
### Week 1-2: Foundation Building
- **Focus**: Core concepts and fundamentals
- **Daily Schedule**:
  - ${Math.floor(hoursPerDay * 0.7)} hours: New material
  - ${Math.ceil(hoursPerDay * 0.3)} hours: Review and practice
- **Activities**: Reading, note-taking, basic exercises
### Week 3-4: Skill Development
- **Focus**: Intermediate concepts and applications
- **Daily Schedule**:
  - ${Math.floor(hoursPerDay * 0.6)} hours: Advanced topics
  - ${Math.ceil(hoursPerDay * 0.4)} hours: Practice problems
- **Activities**: Problem-solving, case studies
### Final Week: Review and Assessment
- **Focus**: Comprehensive review and test preparation
- **Daily Schedule**:
  - ${Math.floor(hoursPerDay * 0.5)} hours: Review notes
  - ${Math.ceil(hoursPerDay * 0.5)} hours: Practice tests
- **Activities**: Mock exams, weak area focus
## Study Tips
1. Take 10-15 minute breaks every hour
2. Use active recall techniques
3. Create summary notes weekly
4. Practice regularly rather than cramming
5. Stay consistent with your schedule
## Progress Tracking
- Weekly self-assessment
- Track completed topics
- Note challenging areas for extra review
- Adjust schedule as needed
*Note: This is a basic template. For a more detailed plan, please try generating again when our AI service is fully available.*`;

      res.json({
        success: true,
        message: 'Study plan generated with template (AI service temporarily unavailable)',
        planDetails: {
          subject,
          totalStudyHours,
          deadline: deadlineDate,
          daysUntilDeadline,
          hoursPerDay,
          currentLevel,
          learningStyle
        },
        studyPlan: fallbackPlan,
        createdAt: new Date(),
        note: 'This is a fallback template due to temporary AI service issues.'
      });
    }
  } catch (error) {
    console.error('Study plan generate error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Server error generating study plan'
    });
  }
};

// Adjust study plan
export const adjustStudyPlan = async (req, res) => {
  try {
    const {
      originalPlan,
      completedHours,
      strugglingAreas = '',
      newDeadline,
      adjustmentReason = ''
    } = req.body;

    let prompt = `Please adjust the following study plan based on the student's progress and feedback:
**Original Study Plan:**
${originalPlan}
**Current Progress:**
- Completed Study Hours: ${completedHours}
- Areas of Difficulty: ${strugglingAreas || 'None specified'}
- Adjustment Reason: ${adjustmentReason || 'Regular progress review'}`;

    if (newDeadline) {
      const newDeadlineDate = new Date(newDeadline);
      const currentDate = new Date();
      const newDaysUntilDeadline = Math.ceil((newDeadlineDate - currentDate) / (1000 * 60 * 60 * 24));
      prompt += `\n- New Deadline: ${newDeadline} (${newDaysUntilDeadline} days from now)`;
    }

    prompt += `\n\nPlease provide an adjusted study plan that:
1. Accounts for the hours already completed
2. Addresses any struggling areas with additional focus
3. Redistributes remaining study time effectively
4. Maintains realistic and achievable goals
5. Includes catch-up strategies if behind schedule
6. Provides motivation and encouragement
Keep the same structure as the original plan but with necessary adjustments for timing, focus areas, and strategies.`;

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const adjustedPlan = response.text();

      res.json({
        success: true,
        message: 'Study plan adjusted successfully',
        adjustedPlan,
        adjustmentDetails: {
          completedHours,
          strugglingAreas,
          newDeadline: newDeadline || null,
          adjustmentReason
        },
        adjustedAt: new Date()
      });
    } catch (aiError) {
      console.error('Gemini AI Plan Adjustment Error:', aiError);
      const fallbackAdjustment = `# Adjusted Study Plan
## Progress Update
- **Completed Hours**: ${completedHours}
- **Areas Needing Focus**: ${strugglingAreas || 'Continue with current approach'}
- **Adjustment Made**: ${adjustmentReason || 'Regular progress review'}
## Recommendations
1. **If Behind Schedule**:
   - Increase daily study time by 25-30%
   - Focus on high-priority topics first
   - Use more efficient study techniques
2. **If On Track**:
   - Continue current schedule
   - Add more practice exercises
   - Begin early review of completed topics
3. **If Ahead of Schedule**:
   - Maintain current pace
   - Add supplementary learning
   - Help others or teach concepts
## Struggling Areas Action Plan
${strugglingAreas ? `- Dedicate extra 30-45 minutes daily to: ${strugglingAreas}
- Seek additional resources or help
- Practice more examples
- Review fundamental concepts` : '- Continue with balanced approach across all topics'}
## Moving Forward
- Reassess progress weekly
- Adjust study methods if needed
- Stay flexible with the plan
- Maintain consistent effort
*Note: This is a basic adjustment template. For detailed personalized adjustments, please try again when AI service is fully available.*`;

      res.json({
        success: true,
        message: 'Study plan adjusted with template (AI service temporarily unavailable)',
        adjustedPlan: fallbackAdjustment,
        adjustmentDetails: {
          completedHours,
          strugglingAreas,
          newDeadline: newDeadline || null,
          adjustmentReason
        },
        adjustedAt: new Date(),
        note: 'This is a fallback template due to temporary AI service issues.'
      });
    }
  } catch (error) {
    console.error('Study plan adjust error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Server error adjusting study plan'
    });
  }
};

// Get study tips
export const getStudyTips = async (req, res) => {
  try {
    const { subject } = req.query;

    const prompt = subject
      ? `Provide 10 specific and actionable study tips for ${subject}. Include both general study strategies and subject-specific techniques.`
      : `Provide 15 universal study tips that work for any subject. Focus on evidence-based learning techniques and productivity strategies.`;

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
      const result = await model.generateContent(prompt);
      const response = await result.response;
      const tips = response.text();

      res.json({
        success: true,
        subject: subject || 'General',
        tips,
        timestamp: new Date()
      });
    } catch (aiError) {
      console.error('Gemini AI Tips Error:', aiError);
      const generalTips = `# Study Tips${subject ? ` for ${subject}` : ''}
1. **Create a Study Schedule**: Plan your study sessions and stick to a routine.
2. **Use Active Recall**: Test yourself regularly instead of just re-reading notes.
3. **Practice Spaced Repetition**: Review material at increasing intervals.
4. **Take Regular Breaks**: Use the Pomodoro Technique (25 min study, 5 min break).
5. **Find Your Optimal Study Environment**: Minimize distractions and maximize focus.
6. **Teach Others**: Explaining concepts helps reinforce your understanding.
7. **Use Multiple Senses**: Combine visual, auditory, and kinesthetic learning.
8. **Create Summary Notes**: Condense information into key points and concepts.
9. **Form Study Groups**: Collaborate with peers for different perspectives.
10. **Stay Healthy**: Get enough sleep, exercise, and eat well for optimal brain function.
11. **Use Memory Techniques**: Try mnemonics, mind maps, and association methods.
12. **Practice Past Papers**: Familiarize yourself with exam formats and question types.
13. **Set Specific Goals**: Define what you want to achieve in each study session.
14. **Eliminate Distractions**: Put away phones and use website blockers if needed.
15. **Stay Consistent**: Regular, moderate study sessions are more effective than cramming.`;

      res.json({
        success: true,
        subject: subject || 'General',
        tips: generalTips,
        timestamp: new Date(),
        note: 'These are general study tips. For personalized advice, try again when AI service is available.'
      });
    }
  } catch (error) {
    console.error('Study tips error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Server error fetching study tips'
    });
  }
};

