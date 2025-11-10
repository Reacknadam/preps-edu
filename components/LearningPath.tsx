import React, { useMemo } from 'react';
import { User, LessonNode, LessonStatus } from '../types';
import Button from './ui/Button';
import { StarIcon, BookOpen, Lock, CheckCircleIcon } from './ui/Icons'; // Import necessary icons

interface LearningPathProps {
  user: User;
  onLessonSelect: (lesson: LessonNode) => void;
  onViewChange: (view: string) => void;
  hasPremium: boolean;
  onUpgradeRequired: () => void;
}

const getLessonIcon = (type: LessonNode['type']) => {
  switch (type) {
    case 'quiz':
      return <BookOpen className="w-8 h-8" />;
    case 'certification':
      return <StarIcon className="w-8 h-8" />;
    default:
      return <BookOpen className="w-8 h-8" />;
  }
};

const LearningPath: React.FC<LearningPathProps> = ({ user, onLessonSelect, onUpgradeRequired, hasPremium }) => {
  const learningPathData = user.learningPath || [];
  const completedLessons = useMemo(() => new Set(user.progress?.completedLessons || []), [user.progress]);

  const lessonStatuses = useMemo(() => {
    const statuses: { [lessonId: string]: LessonStatus } = {};
    let firstAvailableFound = false;

    for (const node of learningPathData) {
      if (completedLessons.has(node.id)) {
        statuses[node.id] = LessonStatus.COMPLETED;
      } else {
        const dependenciesMet = !node.dependencies || node.dependencies.every(dep => completedLessons.has(dep));
        if (dependenciesMet && !firstAvailableFound) {
          statuses[node.id] = LessonStatus.AVAILABLE;
          firstAvailableFound = true;
        } else {
          statuses[node.id] = LessonStatus.LOCKED;
        }
      }
    }
    return statuses;
  }, [learningPathData, completedLessons]);

  const handleNodeClick = (node: LessonNode) => {
    const status = lessonStatuses[node.id];
    if (status === LessonStatus.LOCKED) return;

    if (node.isPremium && !hasPremium) {
      onUpgradeRequired();
      return;
    }

    onLessonSelect(node);
  };

  const nextLesson = useMemo(() => learningPathData.find(node => lessonStatuses[node.id] === LessonStatus.AVAILABLE), [learningPathData, lessonStatuses]);
  let lastModuleTitle: string | undefined = undefined;

  return (
    <div className="h-full overflow-y-auto flex flex-col items-center p-4 pt-10 sm:pt-16 pb-24">
       {nextLesson && (
        <div className="w-full max-w-2xl bg-white rounded-2xl shadow-lg p-6 mb-12 border-2 border-brand-blue-light">
          <div className="flex items-center">
            <div className="text-5xl mr-4">{getLessonIcon(nextLesson.type)}</div>
            <div>
              <h2 className="text-xl font-bold text-brand-gray-800">Prochaine Leçon</h2>
              <p className="text-brand-gray-600">{nextLesson.title}</p>
            </div>
            <Button onClick={() => handleNodeClick(nextLesson)} className="ml-auto px-8 py-3 text-lg">
              Commencer
            </Button>
          </div>
        </div>
      )}

      {learningPathData.length === 0 && (
        <div className="text-center py-16">
          <p className="text-lg text-brand-gray-600">
            Votre parcours d'apprentissage est en cours de génération...
          </p>
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-brand-blue mx-auto mt-6"></div>
        </div>
      )}

      <div className="space-y-8 w-full max-w-2xl">
        {learningPathData.map((lesson) => {
          const status = lessonStatuses[lesson.id] || LessonStatus.LOCKED;
          const isCompleted = status === LessonStatus.COMPLETED;
          const isAvailable = status === LessonStatus.AVAILABLE;
          const showModuleHeader = lesson.moduleTitle !== lastModuleTitle;
          lastModuleTitle = lesson.moduleTitle;

          return (
            <React.Fragment key={lesson.id}>
              {showModuleHeader && (
                <div className="text-center my-6 pt-4">
                  <h2 className="text-2xl font-display font-bold text-brand-blue-dark p-3 bg-brand-gray-200 rounded-lg inline-block">
                    {lesson.moduleTitle}
                  </h2>
                </div>
              )}
              <div className="flex items-center">
                <div className={`relative flex items-center w-full p-4 rounded-xl shadow-md transition-all duration-300
                  ${isCompleted ? 'bg-green-100 border-green-400' : isAvailable ? 'bg-white hover:shadow-lg hover:border-brand-blue' : 'bg-brand-gray-200'}
                  border-2`}>

                  <div className={`flex-shrink-0 w-16 h-16 rounded-full flex items-center justify-center mr-4
                    ${isCompleted ? 'bg-green-500 text-white' : isAvailable ? 'bg-brand-blue text-white' : 'bg-brand-gray-400 text-white'}`}>
                    {status !== LessonStatus.LOCKED ? getLessonIcon(lesson.type) : <Lock className="w-8 h-8"/>}
                  </div>

                  <div className="flex-grow">
                    <h2 className="font-bold text-xl text-brand-blue-dark">{lesson.title}</h2>
                    <p className="text-sm text-brand-gray-600 uppercase">{lesson.type} - {lesson.xp} XP</p>
                  </div>

                  <Button
                    onClick={() => handleNodeClick(lesson)}
                    disabled={status === LessonStatus.LOCKED || isCompleted}
                    className={`ml-4 ${isCompleted ? 'bg-green-600' : ''}`}
                  >
                    {isCompleted ? 'Terminé' : 'Commencer'}
                  </Button>
                </div>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
};

export default LearningPath;
