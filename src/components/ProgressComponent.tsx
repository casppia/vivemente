import { Mic } from 'lucide-react';
import { CEFRLevel } from '../types/level';

interface ProgressComponentProps {
  onSpeakingPracticeClick: () => void;
}

interface UserProgress {
  currentLevel: CEFRLevel;
  nextLevel: CEFRLevel;
  knownWords: number;
  masteredGrammarStructures: string[];
  listeningSpeed: number;
  overallProgress: number;
}

interface Recommendation {
  type: 'vocabulary' | 'grammar' | 'listening';
  message: string;
  action: string;
}

// Placeholder data until real progress tracking is wired in
const userData: UserProgress = {
  currentLevel: 'B1',
  nextLevel: 'B2',
  knownWords: 2100,
  masteredGrammarStructures: ['present perfect', 'conditional simple', 'past continuous'],
  listeningSpeed: 125,
  overallProgress: 45,
};

const levelThresholds: Record<CEFRLevel, { min: number; max: number }> = {
  A1: { min: 0, max: 15 },
  A2: { min: 15, max: 30 },
  B1: { min: 30, max: 55 },
  B2: { min: 55, max: 75 },
  C1: { min: 75, max: 90 },
  C2: { min: 90, max: 100 },
};

// Vocabulary categories to focus on when moving up from each level
const vocabCategoriesFrom: Partial<Record<CEFRLevel, string[]>> = {
  A1: ['Daily Life', 'Family', 'Shopping'],
  A2: ['Work', 'Travel', 'Health'],
  B1: ['Business', 'Technology', 'Environment', 'Politics'],
  B2: ['Abstract Concepts', 'Academic Topics', 'Cultural Nuances'],
  C1: ['Specialized Fields', 'Literary Expressions', 'Idiomatic Language'],
};

const grammarStructures: Partial<Record<CEFRLevel, string[]>> = {
  B1: ['present perfect', 'past continuous', 'conditional simple', 'will future'],
  B2: ['past perfect', 'subjunctive', 'future perfect', 'passive voice', 'reported speech', 'complex conditionals'],
};

const vocabTargets: Record<CEFRLevel, number> = {
  A1: 800, A2: 1500, B1: 2500, B2: 4000, C1: 6000, C2: 8000,
};

const listeningSpeedTargets: Record<CEFRLevel, number> = {
  A1: 60, A2: 90, B1: 120, B2: 150, C1: 180, C2: 200,
};

function getRecommendations(user: UserProgress): Recommendation[] {
  const recommendations: Recommendation[] = [];

  const remainingWords = vocabTargets[user.nextLevel] - user.knownWords;
  if (remainingWords > 0) {
    const categories = vocabCategoriesFrom[user.currentLevel] ?? [];
    recommendations.push({
      type: 'vocabulary',
      message: `Learn ${remainingWords} more words from these categories: ${categories.join(', ')}`,
      action: 'Practice Vocabulary',
    });
  }

  const remainingStructures = (grammarStructures[user.nextLevel] ?? []).filter(
    structure => !user.masteredGrammarStructures.includes(structure)
  );
  if (remainingStructures.length > 0) {
    recommendations.push({
      type: 'grammar',
      message: `Master ${remainingStructures.length} more grammar structures: ${remainingStructures.slice(0, 3).join(', ')}${remainingStructures.length > 3 ? '...' : ''}`,
      action: 'Study Grammar',
    });
  }

  const speedGap = listeningSpeedTargets[user.nextLevel] - user.listeningSpeed;
  if (speedGap > 0) {
    recommendations.push({
      type: 'listening',
      message: `Increase listening comprehension speed by ${Math.round(speedGap)} words per minute`,
      action: 'Listening Practice',
    });
  }

  return recommendations;
}

const ProgressComponent = ({ onSpeakingPracticeClick }: ProgressComponentProps) => {
  const recommendations = getRecommendations(userData);

  // Define CEFR levels for the progress bar
  const cefrLevels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];
  
  // Calculate the width for each level section (100% / 6 levels)
  const levelWidth = 100 / cefrLevels.length;

  return (
    <div className="w-full bg-gray-900 rounded-xl shadow-lg overflow-hidden p-8">
      <div className="space-y-6">
        <h1 className="text-2xl font-bold text-indigo-400 tracking-wide">
          YOUR SPANISH PROGRESS
        </h1>

        <div className="space-y-2">
          <h2 className="text-2xl font-bold text-white">
            You're at {userData.currentLevel} ({userData.overallProgress}%)
          </h2>

          {/* Progress Bar with All Levels */}
          <div className="relative pt-4">
            <div className="w-full h-3 bg-gray-800 rounded-full overflow-hidden">
              <div 
                className="h-full bg-indigo-500 transition-all duration-500 rounded-full"
                style={{ width: `${userData.overallProgress}%` }}
              />
            </div>
            
            {/* Level Markers */}
            <div className="flex justify-between mt-2">
              {cefrLevels.map((level) => (
                <div
                  key={level}
                  className={`text-sm font-medium ${
                    level === userData.currentLevel
                      ? 'text-indigo-400'
                      : 'text-gray-400'
                  }`}
                  style={{ width: `${levelWidth}%`, textAlign: 'center' }}
                >
                  {level}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Next Level Requirements */}
        <div className="mt-12 space-y-4">
          <h2 className="text-gray-400 text-lg">
            To reach {userData.nextLevel} ({levelThresholds[userData.nextLevel].min}%), you need:
          </h2>
          
          <ul className="space-y-3">
            {recommendations.map((rec, idx) => (
              <li key={idx} className="text-gray-300 flex items-start">
                <span className="mr-2">•</span>
                <span>{rec.message}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3 mt-8">
          <button className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white font-medium rounded-lg transition-colors">
            Practice Vocabulary
          </button>
          <button className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white font-medium rounded-lg transition-colors">
            Study Grammar
          </button>
          <button className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white font-medium rounded-lg transition-colors">
            Listening Practice
          </button>
          <button 
            onClick={onSpeakingPracticeClick}
            className="px-6 py-3 bg-indigo-500 hover:bg-indigo-600 text-white font-medium rounded-lg transition-colors flex items-center gap-2"
          >
            <Mic className="w-5 h-5" />
            Speaking Practice
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProgressComponent;