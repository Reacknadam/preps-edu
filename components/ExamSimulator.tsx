import React, { useState } from 'react';
import Button from './ui/Button';
import { generateExam, gradeExam, Exam } from '../services/examSimulator';
import { Award } from 'lucide-react';

type ExamState = 'idle' | 'loading' | 'in-progress' | 'grading' | 'finished';

const ExamSimulator: React.FC = () => {
    const [exam, setExam] = useState<Exam | null>(null);
    const [answers, setAnswers] = useState<{ [key: number]: string }>({});
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
    const [examState, setExamState] = useState<ExamState>('idle');
    const [results, setResults] = useState<{ score: number; feedback: string } | null>(null);

    const startExam = async () => {
        setExamState('loading');
        try {
            const generatedExam = await generateExam();
            setExam(generatedExam);
            setExamState('in-progress');
        } catch (error) {
            console.error(error);
            setExamState('idle');
        }
    };

    const handleAnswerChange = (questionId: number, answer: string) => {
        setAnswers(prev => ({ ...prev, [questionId]: answer }));
    };

    const submitExam = async () => {
        if (!exam) return;
        setExamState('grading');
        try {
            const examResults = await gradeExam(exam.questions, answers);
            setResults(examResults);
            setExamState('finished');
        } catch (error) {
            console.error(error);
            setExamState('in-progress'); // Revert state on error
        }
    };

    if (examState === 'idle' || examState === 'loading') {
        return (
            <div className="max-w-2xl mx-auto p-6 text-center">
                <h2 className="text-3xl font-display font-bold text-brand-blue-dark mb-4">Simulateur d'Examen Blanc</h2>
                <p className="text-lg text-brand-gray-700 mb-8">Testez vos connaissances dans les conditions réelles de l'épreuve finale.</p>
                <Button onClick={startExam} disabled={examState === 'loading'} size="lg">
                    {examState === 'loading' ? "Génération de l'examen..." : "Commencer l'Examen Blanc"}
                </Button>
            </div>
        );
    }

    if (examState === 'finished' && results) {
        return (
            <div className="max-w-2xl mx-auto p-6 text-center">
                <h2 className="text-3xl font-display font-bold text-brand-blue-dark mb-4">Résultats de l'Examen</h2>
                <div className="bg-white p-8 rounded-xl shadow-lg border">
                    <Award className="w-16 h-16 mx-auto text-brand-gold mb-4"/>
                    <p className="text-6xl font-bold text-brand-blue">{results.score}%</p>
                    <p className="text-xl text-brand-gray-600 mb-6">Score Final</p>
                    <div className="text-left bg-brand-blue-light/10 p-4 rounded-lg border border-brand-blue-light/30">
                        <h3 className="font-bold text-lg mb-2">Feedback de l'IA</h3>
                        <p>{results.feedback}</p>
                    </div>
                </div>
                <Button onClick={() => setExamState('idle')} className="mt-8">Passer un autre examen</Button>
            </div>
        )
    }

    const currentQuestion = exam?.questions[currentQuestionIndex];

    return (
        <div className="max-w-2xl mx-auto p-6">
            <h2 className="text-2xl font-bold text-center mb-4">{exam?.title}</h2>
            <div className="text-center mb-6 text-lg font-semibold">Question {currentQuestionIndex + 1} / {exam?.questions.length}</div>

            {currentQuestion && (
                <div className="bg-white p-6 rounded-xl shadow-lg border">
                    <p className="text-xl mb-4">{currentQuestion.question}</p>
                    {currentQuestion.type === 'multiple-choice' && (
                        <div className="flex flex-col space-y-3">
                            {currentQuestion.options?.map(option => (
                                <button
                                    key={option}
                                    onClick={() => handleAnswerChange(currentQuestion.id, option)}
                                    className={`p-3 rounded-lg border-2 text-left ${answers[currentQuestion.id] === option ? 'bg-brand-blue-light/30 border-brand-blue' : ''}`}
                                >
                                    {option}
                                </button>
                            ))}
                        </div>
                    )}
                     {currentQuestion.type === 'short-answer' && (
                        <textarea
                            value={answers[currentQuestion.id] || ''}
                            onChange={e => handleAnswerChange(currentQuestion.id, e.target.value)}
                            className="w-full h-24 p-2 border-2 rounded-lg"
                        />
                    )}
                </div>
            )}

            <div className="flex justify-between mt-8">
                <Button onClick={() => setCurrentQuestionIndex(p => p - 1)} disabled={currentQuestionIndex === 0}>Précédent</Button>
                {currentQuestionIndex < exam!.questions.length - 1 ? (
                    <Button onClick={() => setCurrentQuestionIndex(p => p + 1)}>Suivant</Button>
                ) : (
                    <Button onClick={submitExam} disabled={examState === 'grading'} className="bg-green-600">
                        {examState === 'grading' ? "Correction..." : "Terminer et voir les résultats"}
                    </Button>
                )}
            </div>
        </div>
    );
};

export default ExamSimulator;
