import React, { useMemo } from 'react';
import { User, LessonNode, LessonStatus, SkillLevel } from '../types';
import Button from './ui/Button';
import { CheckCircleIcon, StarIcon, CertificateIcon, HeartIcon } from './ui/Icons';

interface LearningPathProps {
  user: User;
  onLessonSelect: (lesson: LessonNode) => void;
  onViewChange: (view: string) => void;
  hasPremium: boolean;
  onUpgradeRequired: () => void;
}

const pathStructure: LessonNode[] = [
  // A1 - Beginner
  { id: 'greetings1', title: 'Salutations', icon: '👋', type: 'lesson', level: 'A1' },
  { id: 'family1', title: 'Famille', icon: '👨‍👩‍👧', type: 'lesson', level: 'A1' },
  { id: 'food1', title: 'Nourriture', icon: '🍎', type: 'lesson', level: 'A1', isPremium: true },
  { id: 'checkpoint1', title: 'Unité 1 Complète', icon: '🏰', type: 'castle', level: 'A1' },
  // A2 - Elementary
  { id: 'animals1', title: 'Animaux', icon: '🐶', type: 'lesson', level: 'A2' },
  { id: 'colors1', title: 'Couleurs', icon: '🎨', type: 'lesson', level: 'A2' },
  { id: 'reward1', title: 'Bonus Gemmes', icon: '💎', type: 'chest', level: 'A2' },
  { id: 'travel1', title: 'Voyage', icon: '✈️', type: 'lesson', level: 'A2', isPremium: true },
  { id: 'checkpoint2', title: 'Unité 2 Complète', icon: '🏰', type: 'castle', level: 'A2' },
  // B1 - Intermediate
  { id: 'hobbies1', title: 'Loisirs', icon: '🎸', type: 'lesson', level: 'B1' },
  { id: 'work1', title: 'Travail', icon: '💼', type: 'lesson', level: 'B1', isPremium: true },
  { id: 'future1', title: 'Futur', icon: '🚀', type: 'lesson', level: 'B1' },
  { id: 'final_exam', title: 'Certification', icon: '📜', type: 'certification', level: 'B1', isPremium: true },
];

const NodeIcon: React.FC<{ node: LessonNode, status: LessonStatus }> = ({ node, status }) => {
    const isCompleted = status === LessonStatus.COMPLETED;
    let iconContent: React.ReactNode = node.icon;
    let bgColor = 'bg-brand-gray-300'; // Locked

    if (node.type === 'certification') iconContent = <CertificateIcon className="w-12 h-12" />;
    
    if (status !== LessonStatus.LOCKED) {
        bgColor = node.isPremium ? 'bg-purple-500' : 'bg-brand-blue';
        if(isCompleted) bgColor = 'bg-brand-yellow-dark';
    }
    if (node.type === 'certification') bgColor = 'bg-brand-yellow';

    return (
        <div className={`relative w-24 h-24 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 transform hover:scale-105 ${bgColor}`}>
            <div className="absolute -bottom-2 w-20 h-5 bg-gray-400/50 rounded-full" style={{ filter: 'blur(4px)' }}></div>
            <div className={`w-20 h-20 rounded-full flex items-center justify-center text-4xl shadow-inner-3d text-white ${bgColor}`}>
                <span>{iconContent}</span>
            </div>
            {status === LessonStatus.COMPLETED && <div className="absolute -top-1 -right-1"><CheckCircleIcon className="w-8 h-8 text-white bg-brand-yellow-dark rounded-full" /></div>}
            {node.isPremium && status !== LessonStatus.COMPLETED && <div className="absolute -top-1 -right-1"><StarIcon className="w-8 h-8 text-brand-yellow bg-purple-700 rounded-full p-1" /></div>}
        </div>
    );
};

const LevelHeader: React.FC<{ level: SkillLevel }> = ({ level }) => {
    const levelInfo = {
        A1: { title: "Niveau A1 : Débutant", color: "bg-blue-200 text-blue-800" },
        A2: { title: "Niveau A2 : Élémentaire", color: "bg-green-200 text-green-800" },
        B1: { title: "Niveau B1 : Intermédiaire", color: "bg-yellow-200 text-yellow-800" },
    }
    return (
        <div className={`w-full max-w-sm text-center p-3 rounded-lg font-bold text-xl my-8 shadow-md ${levelInfo[level].color}`}>
            {levelInfo[level].title}
        </div>
    )
}

const LearningPath: React.FC<LearningPathProps> = ({ user, onLessonSelect, onUpgradeRequired, hasPremium }) => {
  const lessonStatuses = useMemo(() => {
    const statuses: { [lessonId: string]: LessonStatus } = {};
    const completedSet = new Set(user.progress || []);
    let firstAvailableFound = false;

    for (const node of pathStructure) {
      // Si la leçon est terminée
      if (completedSet.has(node.id)) {
        statuses[node.id] = LessonStatus.COMPLETED;
      } else {
        // Si c'est la première leçon disponible
        if (!firstAvailableFound && (node.type === 'lesson' || node.type === 'certification')) {
          const previousNode = pathStructure[pathStructure.indexOf(node) - 1];
          // Vérifier si la leçon précédente est terminée ou si c'est la première leçon
          if (!previousNode || completedSet.has(previousNode.id) || previousNode.type === 'castle' || previousNode.type === 'chest') {
            statuses[node.id] = LessonStatus.AVAILABLE;
            firstAvailableFound = true;
          } else {
            statuses[node.id] = LessonStatus.LOCKED;
          }
        } else {
          statuses[node.id] = LessonStatus.LOCKED;
        }
      }
    }
    return statuses;
  }, [user.progress]);

  const isNodeLocked = (node: LessonNode): boolean => {
    // Vérifier si c'est une leçon premium et que l'utilisateur n'est pas premium
    if (node.isPremium && !hasPremium) {
      return true;
    }
    
    // La première leçon est toujours disponible
    const nodeIndex = pathStructure.findIndex(n => n.id === node.id);
    if (nodeIndex === 0) return false;
    
    // Vérifier la progression pour les autres leçons
    const previousNode = pathStructure[nodeIndex - 1];
    const previousNodeStatus = lessonStatuses[previousNode.id];
    
    return previousNodeStatus !== LessonStatus.COMPLETED;
  };

  const handleNodeClick = (node: LessonNode) => {
    // Si la leçon est verrouillée, ne rien faire
    if (isNodeLocked(node)) return;
    
    // Si c'est une leçon premium et que l'utilisateur n'est pas premium
    if (node.isPremium && !hasPremium) {
      onUpgradeRequired();
      return;
    }
    
    // Sinon, démarrer la leçon
    onLessonSelect(node);
  };

  const nextLesson = useMemo(() => pathStructure.find(node => lessonStatuses[node.id] === LessonStatus.AVAILABLE && (node.type === 'lesson' || node.type === 'certification')), [lessonStatuses]);
  let lastLevel: SkillLevel | null = null;

  return (
    <div className="h-full overflow-y-auto flex flex-col items-center p-4 pt-10 sm:pt-16 pb-24">
       {nextLesson && (
        <div className="w-full max-w-2xl bg-white rounded-2xl shadow-lg p-6 mb-12 border-2 border-brand-blue-light">
          <div className="flex items-center">
            <div className="text-5xl mr-4">{nextLesson.icon}</div>
            <div>
              <h2 className="text-xl font-bold text-brand-gray-800">Prochaine Leçon</h2>
              <p className="text-brand-gray-600">{nextLesson.title}</p>
            </div>
            <Button onClick={() => onLessonSelect(nextLesson)} className="ml-auto px-8 py-3 text-lg">
              Commencer
            </Button>
          </div>
        </div>
      )}

      {!hasPremium && (
          <div className="w-full max-w-2xl bg-gradient-to-r from-purple-500 to-indigo-600 text-white rounded-2xl shadow-lg p-6 mb-12">
            <div className="flex items-center">
                <StarIcon className="w-12 h-12 text-brand-yellow mr-4"/>
                <div>
                  <h2 className="text-xl font-bold">Passez à Super Preps !</h2>
                  <p className="opacity-90">Vies illimitées, toutes les leçons débloquées, et plus encore.</p>
                </div>
                <Button onClick={onUpgradeRequired} className="ml-auto px-6 py-3 text-base bg-white text-purple-700 border-none shadow-md hover:bg-gray-100">
                  Débloquer
                </Button>
            </div>
          </div>
      )}

      <div className="relative w-full max-w-2xl">
         <svg className="absolute top-0 left-0 w-full h-full" style={{ zIndex: -1 }}>
             <path 
                d="M 50 20 C 150 120, -50 220, 50 320 S 250 420, 150 520 C 50 620, 250 720, 150 820 S -50 920, 50 1020 S 250 1120, 150 1220 C 50 1320, 250 1420, 150 1520" 
                stroke="#cbd5e0" 
                strokeWidth="4" 
                fill="none" 
                strokeDasharray="10 10"
                transform="scale(1.5) translate(-20, -10)"
             />
        </svg>

        <div className="flex flex-col items-center">
            {pathStructure.map((node, index) => {
              const status = lessonStatuses[node.id] || LessonStatus.LOCKED;
              const isAvailable = status !== LessonStatus.LOCKED;
              const alignment = index % 2 === 0 ? 'self-start ml-10 md:ml-20' : 'self-end mr-10 md:mr-20';
              const showHeader = node.level !== lastLevel;
              lastLevel = node.level;

              const handleNodeClick = (node: LessonNode) => {
                if (isNodeLocked(node)) return;
                if (node.isPremium && !hasPremium) {
                  onUpgradeRequired();
                  return;
                }
                onLessonSelect(node);
              };

              return (
                <React.Fragment key={node.id}>
                    {showHeader && <LevelHeader level={node.level} />}
                    <div className={`flex flex-col items-center ${alignment} mt-8`}>
                      <button
                        onClick={() => handleNodeClick(node)}
                        disabled={isNodeLocked(node) || !isAvailable}
                        className={`relative ${isNodeLocked(node) ? 'opacity-50 cursor-not-allowed' : 'hover:scale-105 transition-transform'}`}
                        aria-label={`${isNodeLocked(node) ? 'Leçon verrouillée: ' : 'Commencer la leçon: '}${node.title}`}
                      >
                        <NodeIcon node={node} status={isNodeLocked(node) ? LessonStatus.LOCKED : status} />
                        {node.isPremium && !hasPremium && (
                          <div className="absolute -top-2 -right-2 bg-yellow-400 text-xs font-bold text-yellow-800 px-1.5 py-0.5 rounded-full">
                            PREMIUM
                          </div>
                        )}
                      </button>
                      <p className="mt-2 font-bold text-brand-gray-700">
                        {node.title}
                        {isNodeLocked(node) && node.isPremium && !hasPremium && (
                          <span className="ml-1 text-xs text-yellow-600">(Premium)</span>
                        )}
                      </p>
                    </div>
                </React.Fragment>
              );
            })}
        </div>
      </div>
    </div>
  );
};

export default LearningPath;